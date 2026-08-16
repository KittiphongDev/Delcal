"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SendIcon } from "./icons";
import { ThemeToggle } from "./theme";

interface Message {
  id: string;
  role: "user" | "coach";
  content: string;
}

const STARTERS = [
  "I don't feel like doing today's missions.",
  "Help me plan my evening.",
  "How am I doing this week?",
];

export function CoachScreen() {
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [draft, setDraft] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/coach", { cache: "no-store" });
        const json = await res.json();
        setMessages(res.ok ? json.messages : []);
      } catch {
        setMessages([]);
      }
    })();
  }, []);

  const scrollToEnd = useCallback(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, []);

  useEffect(() => {
    scrollToEnd();
  }, [messages, scrollToEnd]);

  const send = useCallback(
    async (text: string) => {
      const message = text.trim();
      if (!message || streaming) return;

      setError(null);
      setDraft("");
      setStreaming(true);

      const replyId = `coach-${Date.now()}`;
      setMessages((prev) => [
        ...(prev ?? []),
        { id: `user-${Date.now()}`, role: "user", content: message },
        { id: replyId, role: "coach", content: "" },
      ]);

      try {
        const res = await fetch("/api/coach", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message }),
        });

        if (!res.ok || !res.body) {
          const json = await res.json().catch(() => ({}));
          throw new Error(json.error ?? "Your coach isn't answering right now.");
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          setMessages((prev) =>
            (prev ?? []).map((m) =>
              m.id === replyId ? { ...m, content: m.content + chunk } : m,
            ),
          );
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
        setMessages((prev) => (prev ?? []).filter((m) => m.id !== replyId));
      } finally {
        setStreaming(false);
      }
    },
    [streaming],
  );

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    // Enter sends on a hardware keyboard; Shift+Enter makes a new line.
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(draft);
    }
  }

  const empty = messages !== null && messages.length === 0;

  return (
    <main className="safe-top flex min-h-svh flex-col px-4 xs:px-5">
      <header className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="text-[0.875rem] font-bold tracking-wide text-muted-foreground uppercase">
            Delcal
          </p>
          <h1 className="mt-1 text-[2rem] leading-tight font-normal">Coach</h1>
        </div>
        <ThemeToggle className="mt-1 h-11 w-11 shrink-0" />
      </header>

      <div className="flex-1">
        {messages === null ? (
          <div className="flex flex-col gap-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-16 animate-pulse rounded-[22px] bg-muted"
                style={{ width: i % 2 ? "70%" : "85%" }}
              />
            ))}
          </div>
        ) : empty ? (
          <div className="clay rise p-5">
            <h2 className="text-[1.25rem] font-normal">
              I know your goals and today&rsquo;s missions.
            </h2>
            <p className="mt-2 text-[0.9375rem] text-muted-foreground">
              Ask me anything, or start with one of these.
            </p>
            <div className="mt-4 flex flex-col gap-2.5">
              {STARTERS.map((starter) => (
                <button
                  key={starter}
                  type="button"
                  onClick={() => send(starter)}
                  className="clay-sunk clay-press tap rounded-[18px] px-4 py-3 text-left text-[0.9375rem] font-semibold"
                >
                  {starter}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <ul className="flex flex-col gap-3" aria-live="polite">
            {messages.map((m) => (
              <li
                key={m.id}
                className={m.role === "user" ? "flex justify-end" : "flex justify-start"}
              >
                <Bubble role={m.role} content={m.content} />
              </li>
            ))}
          </ul>
        )}

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-2xl bg-destructive/12 px-4 py-3 text-[0.9375rem] font-semibold text-destructive"
          >
            {error}
          </p>
        )}

        <div ref={endRef} className="h-2" />
      </div>

      {/* Composer sits above the tab bar, clear of the home indicator. */}
      <div className="sticky bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-30 -mx-4 mt-3 bg-background/85 px-4 pt-2 pb-2 backdrop-blur-xl xs:-mx-5 xs:px-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(draft);
          }}
          className="flex items-end gap-2.5"
        >
          <label htmlFor="coach-input" className="sr-only">
            Message your coach
          </label>
          <textarea
            id="coach-input"
            ref={inputRef}
            rows={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Tell your coach what's going on…"
            className="clay-input max-h-32 flex-1 resize-none py-3.5"
          />
          <button
            type="submit"
            disabled={streaming || !draft.trim()}
            aria-label="Send message"
            className="clay-btn h-[52px] w-[52px] shrink-0 px-0"
          >
            <SendIcon width={22} height={22} />
          </button>
        </form>
      </div>
    </main>
  );
}

function Bubble({ role, content }: { role: "user" | "coach"; content: string }) {
  const isUser = role === "user";

  if (!isUser && !content) {
    return (
      <span className="clay flex items-center gap-1.5 px-4 py-4" aria-label="Coach is typing">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="typing-dot h-2 w-2 rounded-full bg-muted-foreground"
            style={{ animationDelay: `${i * 180}ms` }}
          />
        ))}
      </span>
    );
  }

  return (
    <span
      className={`max-w-[85%] px-4 py-3 text-[1rem] leading-relaxed whitespace-pre-wrap ${
        isUser
          ? "rounded-[22px] rounded-br-md bg-primary font-semibold text-on-primary"
          : "clay rounded-bl-md"
      }`}
    >
      {content}
    </span>
  );
}
