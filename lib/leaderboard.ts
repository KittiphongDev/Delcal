import type { ObjectId } from "mongodb";
import { ensureIndexes, users } from "./db";
import { levelFromXp } from "./levels";
import { liveStreak } from "./progress";
import { localDate } from "./dates";
import { LEADERBOARD_TOP_LIMIT } from "./limits";
import type { UserDoc } from "./types";

export interface LeaderboardEntry {
  rank: number;
  name: string;
  xp: number;
  level: number;
  streak: number;
  /** True for the signed-in user, so the row can be highlighted. */
  isYou: boolean;
}

export interface Leaderboard {
  top: LeaderboardEntry[];
  /** The viewer's own row, always present even if outside the top slice. */
  you: LeaderboardEntry;
  totalPlayers: number;
}

/** Only ever exposes display names — never email addresses. */
export async function getLeaderboard(viewer: UserDoc): Promise<Leaderboard> {
  await ensureIndexes();
  const col = await users();
  const today = localDate(viewer.profile.timezone);

  const projection = { name: 1, stats: 1 } as const;

  const [rows, totalPlayers, ahead] = await Promise.all([
    col
      .find({}, { projection })
      .sort({ "stats.xp": -1, _id: 1 })
      .limit(LEADERBOARD_TOP_LIMIT)
      .toArray(),
    col.countDocuments({}),
    // Rank = how many people have strictly more XP, plus one.
    col.countDocuments({ "stats.xp": { $gt: viewer.stats.xp } }),
  ]);

  const toEntry = (
    doc: { _id: ObjectId; name: string; stats: UserDoc["stats"] },
    rank: number,
  ): LeaderboardEntry => ({
    rank,
    name: doc.name,
    xp: doc.stats?.xp ?? 0,
    level: levelFromXp(doc.stats?.xp ?? 0),
    streak: liveStreak(doc.stats, today),
    isYou: doc._id.equals(viewer._id),
  });

  const top = rows.map((doc, i) => toEntry(doc, i + 1));
  const mine = top.find((entry) => entry.isYou);

  return {
    top,
    you:
      mine ??
      toEntry(
        { _id: viewer._id, name: viewer.name, stats: viewer.stats },
        ahead + 1,
      ),
    totalPlayers,
  };
}
