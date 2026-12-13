import { users } from "@/lib/db";
import { requireUser, toSafeUser } from "@/lib/auth";
import { fail, handler, ok, readJson, tooMany } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { encryptSecret, maskSecret } from "@/lib/secrets";
import { verifyApiKey } from "@/lib/gemini";
import { API_KEY_MAX_LENGTH, API_KEY_MIN_LENGTH } from "@/lib/limits";

export const runtime = "nodejs";
export const maxDuration = 30;

/** Saves the caller's own Gemini key, after checking Google accepts it. */
export const POST = handler(async (req: Request) => {
  const user = await requireUser();

  // Verification is an outbound call; don't let it be used as a probe oracle.
  const limit = await rateLimit("apikey", user._id.toHexString());
  if (!limit.ok) return tooMany(limit.retryAfter);

  const body = await readJson<{ apiKey: string }>(req);
  const key = (body.apiKey ?? "").trim();

  if (!key) return fail("Enter your API key.", 400, "key_empty");
  if (key.length < API_KEY_MIN_LENGTH || key.length > API_KEY_MAX_LENGTH || /\s/.test(key)) {
    return fail("That doesn't look like an API key.", 400, "key_malformed");
  }

  if (!(await verifyApiKey(key))) {
    return fail("Google rejected that key.", 400, "key_rejected");
  }

  const col = await users();
  const updated = await col.findOneAndUpdate(
    { _id: user._id },
    { $set: { geminiKeyEnc: encryptSecret(key), geminiKeyHint: maskSecret(key) } },
    { returnDocument: "after" },
  );

  return ok({ user: toSafeUser(updated ?? user) });
});

export const DELETE = handler(async () => {
  const user = await requireUser();
  const col = await users();
  const updated = await col.findOneAndUpdate(
    { _id: user._id },
    { $set: { geminiKeyEnc: null, geminiKeyHint: null } },
    { returnDocument: "after" },
  );
  return ok({ user: toSafeUser(updated ?? user) });
});
