import { ObjectId } from "mongodb";
import { chatMessages } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fail, handler, noApiKey, ok, readJson, tooMany } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { resolveApiKey } from "@/lib/api-key";
import { streamText, type GeminiTurn } from "@/lib/gemini";
import { getOrCreateDay } from "@/lib/missions";
import { localDate, prettyDate } from "@/lib/dates";
import { bmi, type UserDoc } from "@/lib/types";
import { liveStreak } from "@/lib/progress";
import { COACH_HISTORY_LIMIT, COACH_MESSAGE_MAX_LENGTH } from "@/lib/limits";

export const runtime = "nodejs";
export const maxDuration = 60;

export const GET = handler(async () => {
  const user = await requireUser();
  const col = await chatMessages();
  const history = await col
    .find({ userId: user._id })
    .sort({ createdAt: -1 })
    .limit(COACH_HISTORY_LIMIT)
    .toArray();

  return ok({
    messages: history.reverse().map((m) => ({
      id: m._id.toHexString(),
      role: m.role,
      content: m.content,
      createdAt: m.createdAt.toISOString(),
    })),
  });
});

async function buildSystemPrompt(user: UserDoc): Promise<string> {
  const tz = user.profile.timezone;
  const today = localDate(tz);
  const day = await getOrCreateDay(user, today);

  const missionLines = day.missions
    .map((m) => `- [${m.done ? "done" : "not done"}] ${m.title} — ${m.detail}`)
    .join("\n");

  const bmiValue = bmi(user.profile);
  const bodyLine = [
    user.profile.heightCm ? `${user.profile.heightCm} cm` : null,
    user.profile.weightKg ? `${user.profile.weightKg} kg` : null,
    bmiValue ? `BMI ${bmiValue}` : null,
  ]
    .filter(Boolean)
    .join(", ");

  return [
    `You are Delcal's coach — ${user.name}'s daily accountability coach.`,
    ``,
    `Voice: direct, warm, and specific. Short paragraphs. Talk like a good coach texting,`,
    `not like a manual. Ask one sharp follow-up question when it actually helps.`,
    `Never use bullet lists longer than 4 items. Never lecture.`,
    ``,
    `--- What you know about them ---`,
    `Today is ${prettyDate(tz)}.`,
    `Goals: ${user.profile.goals.length ? user.profile.goals.join("; ") : "not set yet"}`,
    user.profile.focus ? `Current focus: ${user.profile.focus}` : "",
    user.profile.missionNotes
      ? `How they like their missions: ${user.profile.missionNotes}`
      : "",
    bodyLine ? `Body stats: ${bodyLine}` : "",
    `Streak: ${liveStreak(user.stats, today)} days. Total XP: ${user.stats.xp}.`,
    ``,
    `Today's missions ("${day.theme}"):`,
    missionLines,
    `--- end ---`,
    ``,
    `Reference their actual missions and goals when relevant — that context is why`,
    `they're talking to you rather than a generic chatbot. If they're stuck, help them`,
    `shrink the task until it's startable.`,
    ``,
    `You are not a doctor, therapist, or licensed financial adviser. For medical,`,
    `mental-health, or money questions, give general encouragement and tell them to`,
    `speak to a qualified professional. Never prescribe extreme calorie restriction or`,
    `extreme training loads.`,
    user.profile.language === "th"
      ? [
          ``,
          `IMPORTANT: reply only in natural, everyday Thai — the way a Thai coach`,
          `would text a friend. Warm and direct, not stiff or formal. Use ครับ/ค่ะ`,
          `sparingly. Their missions above are already written in Thai; quote them`,
          `exactly as written rather than translating them.`,
        ].join("\n")
      : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export const POST = handler(async (req: Request) => {
  const user = await requireUser();
  const body = await readJson<{ message: string }>(req);
  const message = (body.message ?? "").trim();

  if (!message) return fail("Say something first.", 400, "message_empty");
  if (message.length > COACH_MESSAGE_MAX_LENGTH) {
    return fail("That message is too long.", 400, "message_long");
  }

  // Each reply is a paid Gemini call, billed to whoever owns the key.
  const limit = await rateLimit("coach", user._id.toHexString());
  if (!limit.ok) return tooMany(limit.retryAfter);

  let apiKey: string;
  try {
    apiKey = resolveApiKey(user);
  } catch {
    return noApiKey();
  }

  const col = await chatMessages();

  const priorDocs = await col
    .find({ userId: user._id })
    .sort({ createdAt: -1 })
    .limit(COACH_HISTORY_LIMIT)
    .toArray();

  const turns: GeminiTurn[] = priorDocs
    .reverse()
    .map((m) => ({ role: m.role === "user" ? "user" : "model", text: m.content }));
  turns.push({ role: "user", text: message });

  const userMessageId = new ObjectId();
  await col.insertOne({
    _id: userMessageId,
    userId: user._id,
    role: "user",
    content: message,
    createdAt: new Date(),
  });

  const system = await buildSystemPrompt(user);
  const encoder = new TextEncoder();
  let reply = "";

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const chunk of streamText({
          apiKey,
          system,
          turns,
          temperature: 0.85,
          maxOutputTokens: 1200,
          thinkingBudget: 0,
        })) {
          reply += chunk;
          controller.enqueue(encoder.encode(chunk));
        }
      } catch (err) {
        console.error("Coach stream failed:", err);
        if (!reply) {
          controller.enqueue(
            encoder.encode(
              user.profile.language === "th"
                ? "ตอนนี้ระบบขัดข้องนิดหน่อย ลองส่งใหม่อีกครั้งนะ"
                : "I couldn't reach my brain just then. Try again in a moment.",
            ),
          );
        }
      } finally {
        controller.close();
        if (reply.trim()) {
          await col
            .insertOne({
              _id: new ObjectId(),
              userId: user._id,
              role: "coach",
              content: reply,
              createdAt: new Date(),
            })
            .catch((err) => console.error("Failed to save coach reply:", err));
        } else {
          // No reply came back — drop the user's message so a retry doesn't
          // leave a duplicate, unanswered turn in the history.
          await col
            .deleteOne({ _id: userMessageId })
            .catch((err) => console.error("Failed to clean up orphan message:", err));
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    },
  });
});

export const DELETE = handler(async () => {
  const user = await requireUser();
  const col = await chatMessages();
  await col.deleteMany({ userId: user._id });
  return ok({ ok: true });
});
