import { users } from "@/lib/db";
import { requireUser, setLanguageCookie, toSafeUser } from "@/lib/auth";
import { handler, ok, readJson } from "@/lib/api";
import { isLocale } from "@/lib/i18n";
import type { Difficulty, UserProfile } from "@/lib/types";

export const runtime = "nodejs";

const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];

export const GET = handler(async () => {
  const user = await requireUser();
  return ok({ user: toSafeUser(user) });
});

function clampNumber(
  value: unknown,
  min: number,
  max: number,
): number | null | undefined {
  if (value === null || value === "") return null;
  if (value === undefined) return undefined;
  const n = Number(value);
  if (!Number.isFinite(n)) return undefined;
  return Math.min(max, Math.max(min, Math.round(n * 10) / 10));
}

export const PATCH = handler(async (req: Request) => {
  const user = await requireUser();
  const body = await readJson<UserProfile>(req);
  const set: Record<string, unknown> = {};

  if (Array.isArray(body.goals)) {
    set["profile.goals"] = body.goals
      .map((g) => String(g).trim().slice(0, 140))
      .filter(Boolean)
      .slice(0, 8);
  }

  if (typeof body.focus === "string") {
    set["profile.focus"] = body.focus.trim().slice(0, 300);
  }

  if (typeof body.missionNotes === "string") {
    set["profile.missionNotes"] = body.missionNotes.trim().slice(0, 600);
  }

  if (typeof body.difficulty === "string" && DIFFICULTIES.includes(body.difficulty)) {
    set["profile.difficulty"] = body.difficulty;
  }

  if (body.missionsPerDay !== undefined) {
    const n = Number(body.missionsPerDay);
    if (Number.isFinite(n)) {
      set["profile.missionsPerDay"] = Math.min(8, Math.max(1, Math.round(n)));
    }
  }

  if (typeof body.timezone === "string" && body.timezone) {
    set["profile.timezone"] = body.timezone;
  }

  if (isLocale(body.language)) {
    set["profile.language"] = body.language;
    // Keep the cookie in step so server renders match the account setting.
    await setLanguageCookie(body.language);
  }

  const height = clampNumber(body.heightCm, 50, 260);
  if (height !== undefined) set["profile.heightCm"] = height;

  const weight = clampNumber(body.weightKg, 20, 400);
  if (weight !== undefined) set["profile.weightKg"] = weight;

  if (Object.keys(set).length === 0) {
    return ok({ user: toSafeUser(user) });
  }

  const col = await users();
  const updated = await col.findOneAndUpdate(
    { _id: user._id },
    { $set: set },
    { returnDocument: "after" },
  );

  return ok({ user: toSafeUser(updated ?? user) });
});
