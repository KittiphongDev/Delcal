/**
 * Every tunable limit in one place. The server enforces these and the UI
 * mirrors them (input min/max/maxLength), so they must never drift apart.
 * Client-safe: no Node-only imports.
 */

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

export const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

// ── accounts ───────────────────────────────────────────────
export const NAME_MAX_LENGTH = 60;
export const PASSWORD_MIN_LENGTH = 8;
/** bcrypt work factor for new password hashes. */
export const BCRYPT_ROUNDS = 10;

// ── profile ────────────────────────────────────────────────
export const GOALS_MAX_COUNT = 8;
export const GOAL_MAX_LENGTH = 140;
export const FOCUS_MAX_LENGTH = 300;
export const MISSION_NOTES_MAX_LENGTH = 600;

export const MISSIONS_PER_DAY_MIN = 1;
export const MISSIONS_PER_DAY_MAX = 8;
export const MISSIONS_PER_DAY_DEFAULT = 4;

export const HEIGHT_CM_RANGE = { min: 50, max: 260 } as const;
export const WEIGHT_KG_RANGE = { min: 20, max: 400 } as const;

// ── coach ──────────────────────────────────────────────────
export const COACH_MESSAGE_MAX_LENGTH = 4000;
/** Past messages shown in the chat and sent back to Gemini as context. */
export const COACH_HISTORY_LIMIT = 30;

// ── ranking ────────────────────────────────────────────────
export const LEADERBOARD_TOP_LIMIT = 25;

// ── Gemini API keys ────────────────────────────────────────
export const API_KEY_MIN_LENGTH = 20;
export const API_KEY_MAX_LENGTH = 400;

// ── rate limits ────────────────────────────────────────────
/**
 * Fixed-window limits for the endpoints that cost money or invite abuse.
 * `limit` requests per `windowMs`, keyed per user (or per IP before sign-in).
 */
export const RATE_LIMITS = {
  /** Each reply is a paid Gemini call. */
  coach: { limit: 40, windowMs: HOUR_MS },
  /** Regenerating is a paid Gemini call. */
  regenerate: { limit: 12, windowMs: DAY_MS },
  /** Key verification is an outbound call; don't make it a probe oracle. */
  apikey: { limit: 10, windowMs: HOUR_MS },
  /** Registration is open, and every account can spend Gemini credit. */
  register: { limit: 5, windowMs: HOUR_MS },
  /** Slows credential stuffing without locking a real user out for long. */
  login: { limit: 15, windowMs: 15 * MINUTE_MS },
} as const;
