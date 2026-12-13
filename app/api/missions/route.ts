import { requireUser, toSafeUser } from "@/lib/auth";
import { apiKeyFailure, handler, ok } from "@/lib/api";
import { getOrCreateDay, serializeDay } from "@/lib/missions";
import { liveStreak } from "@/lib/progress";
import { localDate, prettyDate } from "@/lib/dates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// First load of a new day generates missions with Gemini (~10s), which is over
// Vercel's default function limit.
export const maxDuration = 60;

export const GET = handler(async () => {
  const user = await requireUser();
  const tz = user.profile.timezone;
  const today = localDate(tz);

  let day;
  try {
    day = await getOrCreateDay(user, today);
  } catch (err) {
    const failure = apiKeyFailure(err);
    if (failure) return failure;
    throw err;
  }

  return ok({
    day: serializeDay(day),
    pretty: prettyDate(tz, new Date(), user.profile.language),
    user: toSafeUser(user),
    streak: liveStreak(user.stats, today),
  });
});
