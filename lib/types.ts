import type { ObjectId } from "mongodb";
import type { Locale, TranslationKey } from "./i18n";

export type Difficulty = "easy" | "medium" | "hard";

export type MissionCategory =
  | "body"
  | "mind"
  | "work"
  | "discipline"
  | "connection";

export interface UserProfile {
  goals: string[];
  focus: string;
  /** Free-text steer on what the daily missions should look like. */
  missionNotes: string;
  difficulty: Difficulty;
  timezone: string;
  missionsPerDay: number;
  /** Drives the UI, generated missions and the coach's replies. */
  language: Locale;
  /** Centimetres. null until the user fills it in. */
  heightCm: number | null;
  /** Kilograms. null until the user fills it in. */
  weightKg: number | null;
}

export interface UserStats {
  xp: number;
  streak: number;
  longestStreak: number;
  /** last date (YYYY-MM-DD, user-local) on which every mission was completed */
  lastPerfectDay: string | null;
  totalMissionsDone: number;
}

export interface UserDoc {
  _id: ObjectId;
  email: string;
  name: string;
  passwordHash: string;
  profile: UserProfile;
  stats: UserStats;
  createdAt: Date;
  /** The user's own Gemini key, AES-GCM encrypted. Never sent to the client. */
  geminiKeyEnc?: string | null;
  /** Masked form of the above, safe to display ("AQ.A…RkI8"). */
  geminiKeyHint?: string | null;
}

export interface Mission {
  id: string;
  title: string;
  detail: string;
  category: MissionCategory;
  xp: number;
  done: boolean;
  doneAt: Date | null;
}

export interface MissionDayDoc {
  _id: ObjectId;
  userId: ObjectId;
  /** YYYY-MM-DD in the user's timezone */
  date: string;
  theme: string;
  missions: Mission[];
  generatedAt: Date;
}

export interface ChatMessageDoc {
  _id: ObjectId;
  userId: ObjectId;
  role: "user" | "coach";
  content: string;
  createdAt: Date;
}

/** Shape sent to the browser — no password hash, no secrets, ids as strings. */
export interface SafeUser {
  id: string;
  email: string;
  name: string;
  profile: UserProfile;
  stats: UserStats;
  /** Whether this account has its own Gemini key stored. */
  hasOwnKey: boolean;
  /** Masked hint for the stored key, or null. Never the key itself. */
  keyHint: string | null;
  /** True when the account falls back to the server's key and needs none. */
  usesServerKey: boolean;
}

/** BMI to 1 decimal place, or null if either measurement is missing. */
export function bmi(profile: Pick<UserProfile, "heightCm" | "weightKg">): number | null {
  const { heightCm, weightKg } = profile;
  if (!heightCm || !weightKg || heightCm <= 0) return null;
  const m = heightCm / 100;
  return Math.round((weightKg / (m * m)) * 10) / 10;
}

export function bmiBand(value: number): { key: TranslationKey; tone: string } {
  if (value < 18.5) return { key: "bmi.under", tone: "band-under" };
  if (value < 25) return { key: "bmi.ok", tone: "band-ok" };
  if (value < 30) return { key: "bmi.over", tone: "band-over" };
  return { key: "bmi.high", tone: "band-high" };
}

export const CATEGORY_KEYS: Record<MissionCategory, TranslationKey> = {
  body: "category.body",
  mind: "category.mind",
  work: "category.work",
  discipline: "category.discipline",
  connection: "category.connection",
};
