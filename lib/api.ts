import { NextResponse } from "next/server";
import { UnauthorizedError } from "./auth";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

/**
 * `code` is a stable identifier the client maps to a translated string;
 * `message` is the English fallback for anything that can't be translated.
 */
export function fail(message: string, status = 400, code?: string) {
  return NextResponse.json({ error: message, ...(code ? { code } : {}) }, { status });
}

/** Wraps a handler so thrown errors become clean JSON instead of a 500 page. */
export function handler<A extends unknown[]>(
  fn: (...args: A) => Promise<Response>,
): (...args: A) => Promise<Response> {
  return async (...args: A) => {
    try {
      return await fn(...args);
    } catch (err) {
      if (err instanceof UnauthorizedError) {
        return fail("Not signed in", 401, "unauthorized");
      }
      console.error(err);
      const message = err instanceof Error ? err.message : "Something went wrong";
      return fail(message, 500, "server");
    }
  };
}

/** 429 with a Retry-After header, so clients can back off properly. */
export function tooMany(retryAfter: number) {
  return NextResponse.json(
    { error: "Too many requests.", code: "rate_limited", retryAfter },
    { status: 429, headers: { "Retry-After": String(retryAfter) } },
  );
}

export async function readJson<T>(req: Request): Promise<Partial<T>> {
  try {
    return (await req.json()) as Partial<T>;
  } catch {
    return {};
  }
}
