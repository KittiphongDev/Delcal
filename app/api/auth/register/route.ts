import bcrypt from "bcryptjs";
import { ObjectId } from "mongodb";
import { ensureIndexes, users } from "@/lib/db";
import { setSessionCookie, toSafeUser } from "@/lib/auth";
import { fail, handler, ok, readJson } from "@/lib/api";
import { DEFAULT_TZ } from "@/lib/dates";
import type { UserDoc } from "@/lib/types";

export const runtime = "nodejs";

interface Body {
  name: string;
  email: string;
  password: string;
  timezone: string;
}

export const POST = handler(async (req: Request) => {
  await ensureIndexes();
  const body = await readJson<Body>(req);

  const name = (body.name ?? "").trim();
  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";

  if (name.length < 1 || name.length > 60) {
    return fail("Please enter your name.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return fail("That email address doesn't look right.");
  }
  if (password.length < 8) {
    return fail("Password must be at least 8 characters.");
  }

  const col = await users();
  if (await col.findOne({ email })) {
    return fail("An account with that email already exists.", 409);
  }

  const doc: UserDoc = {
    _id: new ObjectId(),
    email,
    name,
    passwordHash: await bcrypt.hash(password, 10),
    profile: {
      goals: [],
      focus: "",
      difficulty: "medium",
      timezone: body.timezone || DEFAULT_TZ,
      missionsPerDay: 4,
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
      return fail("An account with that email already exists.", 409);
    }
    throw err;
  }

  await setSessionCookie(doc._id.toHexString());
  return ok({ user: toSafeUser(doc) }, 201);
});
