import bcrypt from "bcryptjs";
import { ObjectId } from "mongodb";
import { ensureIndexes, users } from "@/lib/db";
import { setLanguageCookie, setSessionCookie, toSafeUser } from "@/lib/auth";
import { fail, handler, ok, readJson, tooMany } from "@/lib/api";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { DEFAULT_TZ } from "@/lib/dates";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n";
import {
  BCRYPT_ROUNDS,
  MISSIONS_PER_DAY_DEFAULT,
  NAME_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from "@/lib/limits";
import type { UserDoc } from "@/lib/types";

export const runtime = "nodejs";

interface Body {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  timezone: string;
  language: string;
}

export const POST = handler(async (req: Request) => {
  // Registration is open, and every new account can spend Gemini credit.
  const limit = await rateLimit("register", clientIp(req));
  if (!limit.ok) return tooMany(limit.retryAfter);

  await ensureIndexes();
  const body = await readJson<Body>(req);

  const name = (body.name ?? "").trim();
  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";

  if (name.length < 1 || name.length > NAME_MAX_LENGTH) {
    return fail("Please enter your name.", 400, "name_required");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return fail("That email address doesn't look right.", 400, "email_invalid");
  }
  if (password.length < PASSWORD_MIN_LENGTH) {
    return fail("Password must be at least 8 characters.", 400, "password_short");
  }
  // The client checks this too; re-check here so the API can't be used to
  // create an account with a password the user never confirmed.
  if (body.confirmPassword !== undefined && body.confirmPassword !== password) {
    return fail("Those passwords don't match.", 400, "password_mismatch");
  }

  const col = await users();
  if (await col.findOne({ email })) {
    return fail("An account with that email already exists.", 409, "email_taken");
  }

  const language = isLocale(body.language) ? body.language : DEFAULT_LOCALE;

  const doc: UserDoc = {
    _id: new ObjectId(),
    email,
    name,
    passwordHash: await bcrypt.hash(password, BCRYPT_ROUNDS),
    profile: {
      goals: [],
      focus: "",
      missionNotes: "",
      difficulty: "medium",
      timezone: body.timezone || DEFAULT_TZ,
      missionsPerDay: MISSIONS_PER_DAY_DEFAULT,
      language,
      heightCm: null,
      weightKg: null,
    },
    stats: {
      xp: 0,
      streak: 0,
      longestStreak: 0,
      lastPerfectDay: null,
      totalMissionsDone: 0,
    },
    createdAt: new Date(),
  };

  try {
    await col.insertOne(doc);
  } catch (err) {
    // Unique index race between the findOne above and this insert.
    if ((err as { code?: number }).code === 11000) {
      return fail("An account with that email already exists.", 409, "email_taken");
    }
    throw err;
  }

  await setSessionCookie(doc._id.toHexString());
  await setLanguageCookie(language);
  return ok({ user: toSafeUser(doc) }, 201);
});
