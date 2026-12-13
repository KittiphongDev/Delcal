import { requireUser } from "@/lib/auth";
import { apiKeyFailure, fail, handler, ok, tooMany } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { regenerateDay, serializeDay } from "@/lib/missions";
import { localDate } from "@/lib/dates";
import { missionDays } from "@/lib/db";

export const runtime = "nodejs";
export const maxDuration = 60;

export const POST = handler(async () => {
  const user = await requireUser();

  // Regenerating is a paid Gemini call and otherwise unbounded.
  const limit = await rateLimit("regenerate", user._id.toHexString());
  if (!limit.ok) return tooMany(limit.retryAfter);

  const today = localDate(user.profile.timezone);

  // Don't silently discard progress already made today.
  const col = await missionDays();
  const existing = await col.findOne({ userId: user._id, date: today });
  if (existing?.missions.some((m) => m.done)) {
    return fail(
      "You've already completed a mission today — finish the day first.",
      409,
      "day_started",
    );
  }

  try {
    const day = await regenerateDay(user, today);
    return ok({ day: serializeDay(day) });
  } catch (err) {
    const failure = apiKeyFailure(err);
    if (failure) return failure;
    throw err;
  }
});
