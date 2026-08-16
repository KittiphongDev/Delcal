import { missionDays, users } from "./db";
import { shiftDate } from "./dates";
import type { MissionDayDoc, UserDoc, UserStats } from "./types";

/**
 * Toggles one mission and re-derives the user's XP and streak.
 * Returns the updated day plus the new stats.
 */
export async function toggleMission(
  user: UserDoc,
  date: string,
  missionId: string,
  done: boolean,
): Promise<{ day: MissionDayDoc; stats: UserStats } | null> {
  const dayCol = await missionDays();
  const day = await dayCol.findOne({ userId: user._id, date });
  if (!day) return null;

  const index = day.missions.findIndex((m) => m.id === missionId);
  if (index === -1) return null;

  const mission = day.missions[index];
  if (mission.done === done) {
    return { day, stats: user.stats };
  }

  const wasPerfect = day.missions.every((m) => m.done);
  day.missions[index] = {
    ...mission,
    done,
    doneAt: done ? new Date() : null,
  };
  const isPerfect = day.missions.every((m) => m.done);

  await dayCol.updateOne(
    { _id: day._id },
    {
      $set: {
        [`missions.${index}.done`]: done,
        [`missions.${index}.doneAt`]: day.missions[index].doneAt,
      },
    },
  );

  const stats = nextStats(user.stats, {
    date,
    xpDelta: done ? mission.xp : -mission.xp,
    countDelta: done ? 1 : -1,
    becamePerfect: !wasPerfect && isPerfect,
    lostPerfect: wasPerfect && !isPerfect,
  });

  const userCol = await users();
  await userCol.updateOne({ _id: user._id }, { $set: { stats } });

  return { day, stats };
}

function nextStats(
  current: UserStats,
  change: {
    date: string;
    xpDelta: number;
    countDelta: number;
    becamePerfect: boolean;
    lostPerfect: boolean;
  },
): UserStats {
  const stats: UserStats = {
    ...current,
    xp: Math.max(0, current.xp + change.xpDelta),
    totalMissionsDone: Math.max(0, current.totalMissionsDone + change.countDelta),
  };

  if (change.becamePerfect) {
    // Continue the run only if yesterday was also perfect.
    stats.streak =
      current.lastPerfectDay === shiftDate(change.date, -1) ? current.streak + 1 : 1;
    stats.lastPerfectDay = change.date;
    stats.longestStreak = Math.max(current.longestStreak, stats.streak);
  } else if (change.lostPerfect && current.lastPerfectDay === change.date) {
    // Un-checking a mission on the day that completed the run rolls it back.
    stats.streak = Math.max(0, current.streak - 1);
    stats.lastPerfectDay = stats.streak > 0 ? shiftDate(change.date, -1) : null;
  }

  return stats;
}

/**
 * A streak is only alive if the last perfect day was today or yesterday.
 * Computed at read time so a missed day shows as 0 without needing a cron job.
 */
export function liveStreak(stats: UserStats, today: string): number {
  if (!stats.lastPerfectDay) return 0;
  if (stats.lastPerfectDay === today || stats.lastPerfectDay === shiftDate(today, -1)) {
    return stats.streak;
  }
  return 0;
}
