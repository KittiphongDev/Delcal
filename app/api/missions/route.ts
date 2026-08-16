import { requireUser, toSafeUser } from "@/lib/auth";
import { fail, handler, ok } from "@/lib/api";
import { MissingApiKeyError } from "@/lib/api-key";
import { InvalidApiKeyError } from "@/lib/gemini";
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
    if (err instanceof MissingApiKeyError) {
      return fail("Add your Gemini API key in Profile first.", 400, "no_api_key");
    }
    if (err instanceof InvalidApiKeyError) {
      return fail("That Gemini API key was rejected.", 400, "bad_api_key");
    }
    throw err;
  }

  return ok({
    day: serializeDay(day),
    pretty: prettyDate(tz, new Date(), user.profile.language),
    user: toSafeUser(user),
    streak: liveStreak(user.stats, today),
  });
});
