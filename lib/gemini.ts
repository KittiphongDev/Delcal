const API_ROOT = "https://generativelanguage.googleapis.com/v1beta/models";

function model(): string {
  return process.env.GEMINI_MODEL || "gemini-2.5-flash";
}

export interface GeminiTurn {
  role: "user" | "model";
  text: string;
}

interface GenerateOptions {
  /** Billed against this key — the caller's own, or the server's for owners. */
  apiKey: string;
  system: string;
  turns: GeminiTurn[];
  /** JSON Schema (Gemini subset). When set, the reply is parsed as JSON. */
  responseSchema?: Record<string, unknown>;
  temperature?: number;
  maxOutputTokens?: number;
  /** 0 disables Gemini 2.5's thinking pass — much faster first token for chat. */
  thinkingBudget?: number;
}

function body(opts: GenerateOptions) {
  return {
    systemInstruction: { parts: [{ text: opts.system }] },
    contents: opts.turns.map((t) => ({ role: t.role, parts: [{ text: t.text }] })),
    generationConfig: {
      temperature: opts.temperature ?? 0.9,
      maxOutputTokens: opts.maxOutputTokens ?? 2048,
      ...(opts.thinkingBudget !== undefined
        ? { thinkingConfig: { thinkingBudget: opts.thinkingBudget } }
        : {}),
      ...(opts.responseSchema
        ? {
            responseMimeType: "application/json",
            responseSchema: opts.responseSchema,
          }
        : {}),
    },
  };
}

async function call(path: string, opts: GenerateOptions, signal?: AbortSignal) {
  const res = await fetch(`${API_ROOT}/${model()}:${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": opts.apiKey,
    },
    body: JSON.stringify(body(opts)),
    signal,
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    // 400/403 from Gemini almost always means the key itself is bad.
    if (res.status === 400 || res.status === 403) {
      throw new InvalidApiKeyError(detail.slice(0, 300));
    }
    throw new Error(`Gemini ${res.status}: ${detail.slice(0, 400)}`);
  }
  return res;
}

/** The supplied key was rejected by Google. */
export class InvalidApiKeyError extends Error {
  constructor(detail: string) {
    super(`Gemini rejected the API key: ${detail}`);
    this.name = "InvalidApiKeyError";
  }
}

/** Cheap round-trip used to check a key before saving it. */
export async function verifyApiKey(key: string): Promise<boolean> {
  try {
    await generateText({
      apiKey: key,
      system: "Reply with the single word OK.",
      turns: [{ role: "user", text: "ping" }],
      maxOutputTokens: 16,
      thinkingBudget: 0,
      temperature: 0,
    });
    return true;
  } catch (err) {
    if (err instanceof InvalidApiKeyError) return false;
    throw err;
  }
}

/** One-shot generation. Returns the model's text. */
export async function generateText(opts: GenerateOptions): Promise<string> {
  const res = await call("generateContent", opts);
  const json = await res.json();
  const parts = json?.candidates?.[0]?.content?.parts;
  const text = Array.isArray(parts)
    ? parts.map((p: { text?: string }) => p.text ?? "").join("")
    : "";
  if (!text.trim()) {
    const reason = json?.candidates?.[0]?.finishReason ?? "no candidates";
    throw new Error(`Gemini returned no text (${reason}).`);
  }
  return text;
}

/** Generation constrained to a JSON schema. */
export async function generateJson<T>(
  opts: GenerateOptions & { responseSchema: Record<string, unknown> },
): Promise<T> {
  const text = await generateText({ temperature: 1, ...opts });
  try {
    return JSON.parse(text) as T;
  } catch {
    // Very occasionally the model wraps JSON in a code fence.
    const match = text.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (match) return JSON.parse(match[0]) as T;
    throw new Error("Gemini did not return valid JSON.");
  }
}

/** Streams plain text chunks as they are produced. */
export async function* streamText(
  opts: GenerateOptions,
  signal?: AbortSignal,
): AsyncGenerator<string> {
  const res = await call("streamGenerateContent?alt=sse", opts, signal);
  if (!res.body) throw new Error("Gemini returned an empty stream.");

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    // SSE frames are separated by a blank line; each carries one `data:` line.
    // Gemini uses CRLF, so match both separators rather than assuming "\n\n".
    let match: RegExpMatchArray | null;
    while ((match = buffer.match(/\r?\n\r?\n/)) !== null) {
      const split = match.index!;
      const frame = buffer.slice(0, split);
      buffer = buffer.slice(split + match[0].length);

      const line = frame.split(/\r?\n/).find((l) => l.startsWith("data:"));
      if (!line) continue;
      const payload = line.slice(5).trim();
      if (!payload || payload === "[DONE]") continue;

      try {
        const json = JSON.parse(payload);
        const parts = json?.candidates?.[0]?.content?.parts ?? [];
        for (const part of parts) {
          // `thought: true` parts are the model's private reasoning — never show them.
          if (part?.thought) continue;
          if (typeof part?.text === "string" && part.text) yield part.text;
        }
      } catch {
        // Skip malformed frames rather than killing the whole stream.
      }
    }
  }
}
