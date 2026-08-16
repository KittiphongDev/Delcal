import { decryptSecret } from "./secrets";
import type { UserDoc } from "./types";

/**
 * Who may spend the server's Gemini key. Everyone else supplies their own, so
 * the owner's quota can't be drained by anyone who signs up.
 * Comma-separated in OWNER_EMAILS; matching is case-insensitive.
 */
function serverKeyOwners(): string[] {
  return (process.env.OWNER_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function usesServerKey(user: Pick<UserDoc, "email">): boolean {
  return serverKeyOwners().includes(user.email.toLowerCase());
}

/** Raised when a user has no key of their own and isn't allowed the server's. */
export class MissingApiKeyError extends Error {
  constructor() {
    super("No Gemini API key for this account");
    this.name = "MissingApiKeyError";
  }
}

/**
 * The key to bill this user's request against: their own if stored, otherwise
 * the server's only for owner accounts.
 */
export function resolveApiKey(user: UserDoc): string {
  const own = decryptSecret(user.geminiKeyEnc);
  if (own) return own;

  if (usesServerKey(user)) {
    const serverKey = process.env.GEMINI_API_KEY;
    if (serverKey) return serverKey;
  }

  throw new MissingApiKeyError();
}

/** True if this request would work — used to render UI without attempting a call. */
export function hasUsableKey(user: UserDoc): boolean {
  try {
    resolveApiKey(user);
    return true;
  } catch {
    return false;
  }
}
