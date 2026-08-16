import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "node:crypto";

/**
 * Authenticated encryption for secrets held at rest — currently each user's own
 * Gemini API key. AES-256-GCM, with the key derived from AUTH_SECRET so there is
 * no second secret to manage. Rotating AUTH_SECRET invalidates stored keys, which
 * is the safe direction: users re-enter them, nothing silently decrypts wrong.
 */
const VERSION = "v1";
const IV_BYTES = 12;
const TAG_BYTES = 16;

let cachedKey: Buffer | null = null;

function encryptionKey(): Buffer {
  if (cachedKey) return cachedKey;
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("AUTH_SECRET is not set (or is too short).");
  }
  // Fixed salt: the secret is already high-entropy, and a stored random salt
  // would have to travel with every ciphertext for no added strength here.
  cachedKey = scryptSync(secret, "delcal:secret-box:v1", 32);
  return cachedKey;
}

export function encryptSecret(plaintext: string): string {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${VERSION}:${Buffer.concat([iv, tag, ciphertext]).toString("base64")}`;
}

/** Returns null rather than throwing, so one bad record can't break a request. */
export function decryptSecret(payload: string | null | undefined): string | null {
  if (!payload) return null;
  try {
    const [version, encoded] = payload.split(":");
    if (version !== VERSION || !encoded) return null;

    const raw = Buffer.from(encoded, "base64");
    const iv = raw.subarray(0, IV_BYTES);
    const tag = raw.subarray(IV_BYTES, IV_BYTES + TAG_BYTES);
    const ciphertext = raw.subarray(IV_BYTES + TAG_BYTES);

    const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
  } catch {
    // Wrong AUTH_SECRET, tampered ciphertext, or corrupt record.
    return null;
  }
}

/** A non-reversible hint for the UI, e.g. "AQ.A…RkI8". Never the whole key. */
export function maskSecret(secret: string): string {
  const trimmed = secret.trim();
  if (trimmed.length <= 8) return "••••";
  return `${trimmed.slice(0, 4)}…${trimmed.slice(-4)}`;
}
