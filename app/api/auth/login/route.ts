import bcrypt from "bcryptjs";
import { users } from "@/lib/db";
import { setLanguageCookie, setSessionCookie, toSafeUser } from "@/lib/auth";
import { DEFAULT_LOCALE } from "@/lib/i18n";
import { fail, handler, ok, readJson, tooMany } from "@/lib/api";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

/** A real bcrypt hash of a value nobody can supply, used to equalise timing. */
const DUMMY_HASH = "$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy";

interface Body {
  email: string;
  password: string;
  timezone: string;
}

export const POST = handler(async (req: Request) => {
  const body = await readJson<Body>(req);
  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";

  if (!email || !password) {
    return fail("Enter your email and password.", 400, "credentials_required");
  }

  // Slows credential stuffing without locking a real user out for long.
  const limit = await rateLimit("login", clientIp(req), 15, 15 * 60 * 1000);
  if (!limit.ok) return tooMany(limit.retryAfter);

  const col = await users();
  const user = await col.findOne({ email });

  // Always run a hash comparison, even when the account doesn't exist —
  // returning early would make "no such user" measurably faster than
  // "wrong password" and leak which emails are registered.
  const hash = user?.passwordHash ?? DUMMY_HASH;
  const passwordMatches = await bcrypt.compare(password, hash);

  // Same message either way so the form can't be used to enumerate accounts.
  if (!user || !passwordMatches) {
    return fail("Wrong email or password.", 401, "credentials_invalid");
  }

  // Keep the timezone fresh — it decides when the user's day rolls over.
  if (body.timezone && body.timezone !== user.profile.timezone) {
    await col.updateOne({ _id: user._id }, { $set: { "profile.timezone": body.timezone } });
    user.profile.timezone = body.timezone;
  }

  await setSessionCookie(user._id.toHexString());
  // The account's saved language wins over whatever this device was showing.
  await setLanguageCookie(user.profile.language ?? DEFAULT_LOCALE);
  return ok({ user: toSafeUser(user) });
});
