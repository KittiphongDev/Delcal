import type { Collection } from "mongodb";
import { getDb } from "./db";
import { RATE_LIMITS } from "./limits";

/**
 * Fixed-window rate limiting, stored in MongoDB rather than memory so it holds
 * across serverless instances. Guards the endpoints that cost money — every
 * coach message and mission regeneration is a paid Gemini call, and anyone can
 * register (OWASP LLM10, Unbounded Consumption).
 */
interface RateLimitDoc {
  _id: string;
  count: number;
  resetAt: Date;
}

let ready: Promise<void> | null = null;

async function collection(): Promise<Collection<RateLimitDoc>> {
  const col = (await getDb()).collection<RateLimitDoc>("rateLimits");
  // TTL index sweeps expired windows; harmless to request repeatedly.
  ready ??= col
    .createIndex({ resetAt: 1 }, { expireAfterSeconds: 0 })
    .then(() => undefined)
    .catch((err) => {
      ready = null;
      throw err;
    });
  await ready;
  return col;
}

export interface RateLimitResult {
  ok: boolean;
  /** Seconds until the window resets, when blocked. */
  retryAfter: number;
}

export type RateLimitBucket = keyof typeof RATE_LIMITS;

/** Counts one request against `bucket` for `key`; limits live in lib/limits.ts. */
export async function rateLimit(
  bucket: RateLimitBucket,
  key: string,
): Promise<RateLimitResult> {
  const { limit, windowMs } = RATE_LIMITS[bucket];
  const now = new Date();
  const id = `${bucket}:${key}`;

  try {
    const col = await collection();

    // Only increments while the window is still open.
    const open = await col.findOneAndUpdate(
      { _id: id, resetAt: { $gt: now } },
      { $inc: { count: 1 } },
      { returnDocument: "after" },
    );

    if (!open) {
      // No window, or the previous one expired — start a fresh one.
      await col.updateOne(
        { _id: id },
        { $set: { count: 1, resetAt: new Date(now.getTime() + windowMs) } },
        { upsert: true },
      );
      return { ok: true, retryAfter: 0 };
    }

    if (open.count > limit) {
      return {
        ok: false,
        retryAfter: Math.max(1, Math.ceil((open.resetAt.getTime() - now.getTime()) / 1000)),
      };
    }

    return { ok: true, retryAfter: 0 };
  } catch (err) {
    // A limiter outage must not take the app down with it.
    console.error("Rate limit check failed, allowing request:", err);
    return { ok: true, retryAfter: 0 };
  }
}

/** Best-effort client address, for limiting unauthenticated endpoints. */
export function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}
