import { requireUser } from "@/lib/auth";
import { fail, handler, ok, readJson } from "@/lib/api";
import { serializeDay } from "@/lib/missions";
import { liveStreak, toggleMission } from "@/lib/progress";
import { isValidDate, localDate } from "@/lib/dates";

export const runtime = "nodejs";

interface Body {
  missionId: string;
  done: boolean;
  date?: string;
}

export const POST = handler(async (req: Request) => {
  const user = await requireUser();
  const body = await readJson<Body>(req);

  if (!body.missionId) return fail("Missing missionId.");
  if (typeof body.done !== "boolean") return fail("Missing done flag.");

  const date =
    body.date && isValidDate(body.date) ? body.date : localDate(user.profile.timezone);

  const result = await toggleMission(user, date, body.missionId, body.done);
  if (!result) return fail("That mission no longer exists.", 404, "mission_missing");

  return ok({
    day: serializeDay(result.day),
    stats: result.stats,
    streak: liveStreak(result.stats, localDate(user.profile.timezone)),
  });
});
