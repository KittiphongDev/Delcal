import { requireUser } from "@/lib/auth";
import { fail, handler, ok } from "@/lib/api";
import { regenerateDay, serializeDay } from "@/lib/missions";
import { localDate } from "@/lib/dates";
import { missionDays } from "@/lib/db";

export const runtime = "nodejs";
export const maxDuration = 60;

export const POST = handler(async () => {
  const user = await requireUser();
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

  const day = await regenerateDay(user, today);
  return ok({ day: serializeDay(day) });
});
