import { MongoClient, type Db, type Collection } from "mongodb";
import type { ChatMessageDoc, MissionDayDoc, UserDoc } from "./types";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "delcal";

if (!uri) {
  throw new Error("MONGODB_URI is not set. Copy .env.example to .env.local.");
}

// Reuse one client across hot reloads in dev and across warm lambda invocations
// on Vercel — otherwise every request opens a new connection pool.
declare global {
  var _delcalMongo: Promise<MongoClient> | undefined;
}

const clientPromise: Promise<MongoClient> =
  global._delcalMongo ??
  (global._delcalMongo = new MongoClient(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10_000,
  }).connect());

export async function getDb(): Promise<Db> {
  const client = await clientPromise;
  return client.db(dbName);
}

export async function users(): Promise<Collection<UserDoc>> {
  return (await getDb()).collection<UserDoc>("users");
}

export async function missionDays(): Promise<Collection<MissionDayDoc>> {
  return (await getDb()).collection<MissionDayDoc>("missionDays");
}

export async function chatMessages(): Promise<Collection<ChatMessageDoc>> {
  return (await getDb()).collection<ChatMessageDoc>("chatMessages");
}

let indexesReady: Promise<void> | null = null;

/** Idempotent; the driver no-ops when an index already exists. */
export function ensureIndexes(): Promise<void> {
  indexesReady ??= (async () => {
    const [u, m, c] = await Promise.all([users(), missionDays(), chatMessages()]);
    await Promise.all([
      u.createIndex({ email: 1 }, { unique: true }),
      // Backs the leaderboard's sort and its rank count.
      u.createIndex({ "stats.xp": -1 }),
      m.createIndex({ userId: 1, date: 1 }, { unique: true }),
      c.createIndex({ userId: 1, createdAt: 1 }),
    ]);
  })().catch((err) => {
    indexesReady = null;
    throw err;
  });
  return indexesReady;
}
