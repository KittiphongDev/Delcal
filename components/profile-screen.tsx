"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ThemePicker } from "./theme";
import { BodyCard } from "./body-card";
import { LogoutIcon } from "./icons";
import type { Difficulty, SafeUser } from "@/lib/types";

const DIFFICULTIES: { value: Difficulty; label: string; hint: string }[] = [
  { value: "easy", label: "Easy", hint: "Gentle. Build the habit first." },
  { value: "medium", label: "Medium", hint: "Real effort, still sustainable." },
  { value: "hard", label: "Hard", hint: "Push me. No excuses." },
];

export function ProfileScreen() {
  const router = useRouter();
  const params = useSearchParams();
  const welcome = params.get("welcome") === "1";

  const [user, setUser] = useState<SafeUser | null>(null);
  const [goalsText, setGoalsText] = useState("");
  const [focus, setFocus] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/profile", { cache: "no-store" });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? "Couldn't load your profile.");
        applyUser(json.user);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Couldn't load your profile.");
      }
    })();
  }, []);

  function applyUser(next: SafeUser) {
    setUser(next);
    setGoalsText(next.profile.goals.join("\n"));
    setFocus(next.profile.focus);
  }

  async function patch(body: Record<string, unknown>) {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Couldn't save.");
      setUser(json.user);
      setSaved(true);
      setTimeout(() => setSaved(false), 2200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save.");
    } finally {
      setSaving(false);
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  if (!user) {
    return (
      <main className="safe-top px-4 xs:px-5">
        <div className="mb-5 h-16 w-2/3 animate-pulse rounded-2xl bg-muted" />
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-36 animate-pulse rounded-[22px] bg-muted" />
          ))}
        </div>
        {error && (
          <p role="alert" className="mt-4 font-semibold text-destructive">
            {error}
          </p>
        )}
      </main>
    );
  }

  return (
    <main className="safe-top px-4 xs:px-5">
      <header className="mb-5">
        <p className="text-[0.875rem] font-bold tracking-wide text-muted-foreground uppercase">
          {user.email}
        </p>
        <h1 className="mt-1 text-[2rem] leading-tight font-normal">{user.name}</h1>
      </header>

      {welcome && (
        <div className="clay rise mb-4 border-l-4 border-accent p-5">
          <h2 className="text-[1.125rem] font-normal">Welcome to Delcal.</h2>
          <p className="mt-1.5 text-[0.9375rem] text-muted-foreground">
            Add a few goals below — your missions and your coach are built from them.
            You can change these any time.
          </p>
        </div>
      )}

      {/* 2x2 on the smallest phones, one row from 360px up. */}
      <div className="mb-4 grid grid-cols-2 gap-2 xs:grid-cols-4 xs:gap-2.5">
        <Stat label="Streak" value={String(user.stats.streak)} />
        <Stat label="Best" value={String(user.stats.longestStreak)} />
        <Stat label="Missions" value={String(user.stats.totalMissionsDone)} />
        <Stat label="XP" value={String(user.stats.xp)} />
      </div>

      <div className="mb-4">
        <BodyCard user={user} onSaved={setUser} />
      </div>

      <section className="clay mb-4 p-5">
        <h2 className="text-[1.25rem] font-normal">Your goals</h2>
        <p className="mt-1 mb-3 text-[0.875rem] text-muted-foreground">
          One per line. These drive every mission you get.
        </p>
        <label htmlFor="goals" className="sr-only">
          Goals, one per line
        </label>
        <textarea
          id="goals"
          rows={5}
          value={goalsText}
          onChange={(e) => setGoalsText(e.target.value)}
          placeholder={"Get to 70 kg\nShip my side project\nRead 24 books this year"}
          className="clay-input resize-none leading-relaxed"
        />

        <label htmlFor="focus" className="mt-4 mb-2 block text-[0.9375rem] font-bold">
          Right now, what matters most?
        </label>
        <textarea
          id="focus"
          rows={2}
          value={focus}
          onChange={(e) => setFocus(e.target.value)}
          placeholder="Exams in three weeks, so mornings are tight."
          className="clay-input resize-none leading-relaxed"
        />

        <button
          onClick={() => patch({ goals: goalsText.split("\n"), focus })}
          disabled={saving}
          className="clay-btn mt-4 w-full"
        >
          {saving ? "Saving…" : saved ? "Saved" : "Save goals"}
        </button>
      </section>

      <section className="clay mb-4 p-5">
        <h2 className="text-[1.25rem] font-normal">Difficulty</h2>
        <div className="mt-3 flex flex-col gap-2.5">
          {DIFFICULTIES.map((option) => {
            const active = user.profile.difficulty === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => patch({ difficulty: option.value })}
                className={`clay-press tap rounded-[18px] px-4 py-3 text-left transition-colors duration-200 ${
                  active ? "clay text-brand" : "clay-sunk"
                }`}
              >
                <span className="block text-[1rem] font-bold">{option.label}</span>
                <span className="block text-[0.8125rem] text-muted-foreground">
                  {option.hint}
                </span>
              </button>
            );
          })}
        </div>

        <label htmlFor="count" className="mt-5 mb-2 block text-[0.9375rem] font-bold">
          Missions per day:{" "}
          <span className="text-brand">{user.profile.missionsPerDay}</span>
        </label>
        <input
          id="count"
          type="range"
          min={1}
          max={8}
          step={1}
          value={user.profile.missionsPerDay}
          onChange={(e) => patch({ missionsPerDay: Number(e.target.value) })}
          className="h-11 w-full accent-[var(--c-primary)]"
        />
        <p className="text-[0.8125rem] text-muted-foreground">
          Takes effect on your next set of missions.
        </p>
      </section>

      <section className="clay mb-4 p-5">
        <h2 className="text-[1.25rem] font-normal">Appearance</h2>
        <p className="mt-1 mb-3 text-[0.875rem] text-muted-foreground">
          Device follows your iPhone&rsquo;s light/dark setting automatically.
        </p>
        <ThemePicker />
      </section>

      {error && (
        <p role="alert" className="mb-4 font-semibold text-destructive">
          {error}
        </p>
      )}

      <button onClick={logout} className="clay-btn clay-btn-ghost w-full text-destructive">
        <LogoutIcon width={20} height={20} />
        Sign out
      </button>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="clay flex min-w-0 flex-1 flex-col items-center justify-center px-1 py-3">
      <span className="font-display text-[1.375rem] leading-none">{value}</span>
      <span className="mt-1 text-[0.625rem] font-bold tracking-wide text-muted-foreground uppercase">
        {label}
      </span>
    </div>
  );
}
