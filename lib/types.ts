import type { ObjectId } from "mongodb";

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
  difficulty: Difficulty;
  timezone: string;
  missionsPerDay: number;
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

/** Shape sent to the browser — no password hash, ids as strings. */
export interface SafeUser {
  id: string;
  email: string;
  name: string;
  profile: UserProfile;
  stats: UserStats;
}

/** BMI to 1 decimal place, or null if either measurement is missing. */
export function bmi(profile: Pick<UserProfile, "heightCm" | "weightKg">): number | null {
  const { heightCm, weightKg } = profile;
  if (!heightCm || !weightKg || heightCm <= 0) return null;
  const m = heightCm / 100;
  return Math.round((weightKg / (m * m)) * 10) / 10;
}

export function bmiBand(value: number): { label: string; tone: string } {
  if (value < 18.5) return { label: "Underweight", tone: "band-under" };
  if (value < 25) return { label: "Healthy", tone: "band-ok" };
  if (value < 30) return { label: "Overweight", tone: "band-over" };
  return { label: "Obese", tone: "band-high" };
}

export const CATEGORY_LABELS: Record<MissionCategory, string> = {
  body: "Body",
  mind: "Mind",
  work: "Work",
  discipline: "Discipline",
  connection: "Connection",
};
