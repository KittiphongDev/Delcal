import { cookies } from "next/headers";
import { ObjectId } from "mongodb";
import { users } from "./db";
import { COOKIE_NAME, MAX_AGE_SECONDS, readSession, signSession } from "./session";
import { DEFAULT_LOCALE, LANG_COOKIE, type Locale } from "./i18n";
import { usesServerKey } from "./api-key";
import { ONE_YEAR_SECONDS } from "./limits";
import type { SafeUser, UserDoc } from "./types";

export { COOKIE_NAME, readSession, signSession };

export async function setSessionCookie(userId: string): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE_NAME, await signSession(userId), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

/** Mirrors the account's language into a cookie the root layout can read. */
export async function setLanguageCookie(locale: Locale): Promise<void> {
  const jar = await cookies();
  jar.set(LANG_COOKIE, locale, {
    httpOnly: false, // the client updates it too when the user switches language
    sameSite: "lax",
    path: "/",
    maxAge: ONE_YEAR_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE_NAME, "", { httpOnly: true, path: "/", maxAge: 0 });
}

/** Returns the signed-in user, or null. Safe to call from pages and route handlers. */
export async function currentUser(): Promise<UserDoc | null> {
  const jar = await cookies();
  const userId = await readSession(jar.get(COOKIE_NAME)?.value);
  if (!userId || !ObjectId.isValid(userId)) return null;
  const col = await users();
  return col.findOne({ _id: new ObjectId(userId) });
}

/** Throws a 401-shaped error when there is no session. */
export async function requireUser(): Promise<UserDoc> {
  const user = await currentUser();
  if (!user) throw new UnauthorizedError();
  return user;
}

export class UnauthorizedError extends Error {
  constructor() {
    super("Not signed in");
    this.name = "UnauthorizedError";
  }
}

export function toSafeUser(user: UserDoc): SafeUser {
  return {
    id: user._id.toHexString(),
    email: user.email,
    name: user.name,
    // Accounts created before languages existed have no `language` field.
    profile: { ...user.profile, language: user.profile.language ?? DEFAULT_LOCALE },
    stats: user.stats,
    // Status only — the encrypted key itself never leaves the server.
    hasOwnKey: Boolean(user.geminiKeyEnc),
    keyHint: user.geminiKeyHint ?? null,
    usesServerKey: usesServerKey(user),
  };
}
