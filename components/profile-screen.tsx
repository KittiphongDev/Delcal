"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ThemePicker } from "./theme";
import { BodyCard } from "./body-card";
import { LevelCard } from "./level-card";
import { ApiKeyCard } from "./api-key-card";
import { LogoutIcon } from "./icons";
import { useI18n } from "./i18n-provider";
import { LOCALES, LOCALE_NAMES, type Locale, type TranslationKey } from "@/lib/i18n";
import {
  FOCUS_MAX_LENGTH,
  MISSION_NOTES_MAX_LENGTH,
  MISSIONS_PER_DAY_MAX,
  MISSIONS_PER_DAY_MIN,
} from "@/lib/limits";
import type { Difficulty, SafeUser } from "@/lib/types";

const DIFFICULTIES: {
  value: Difficulty;
  label: TranslationKey;
  hint: TranslationKey;
}[] = [
  { value: "easy", label: "profile.easy", hint: "profile.easyHint" },
  { value: "medium", label: "profile.medium", hint: "profile.mediumHint" },
  { value: "hard", label: "profile.hard", hint: "profile.hardHint" },
];

export function ProfileScreen() {
  const router = useRouter();
  const params = useSearchParams();
  const { t, tError, locale, setLocale } = useI18n();
  const welcome = params.get("welcome") === "1";

  const [user, setUser] = useState<SafeUser | null>(null);
  const [goalsText, setGoalsText] = useState("");
  const [focus, setFocus] = useState("");
  const [missionNotes, setMissionNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Errors are caught inside, so the returned promise never rejects.
    void (async () => {
      try {
        const res = await fetch("/api/profile", { cache: "no-store" });
        const json = await res.json();
        if (!res.ok) throw new Error(tError(json, "profile.loadFailed"));
        applyUser(json.user);
        // The account is the source of truth if this device disagrees.
        if (json.user.profile.language && json.user.profile.language !== locale) {
          setLocale(json.user.profile.language);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : t("profile.loadFailed"));
      }
    })();
    // Runs once on mount; the locale check inside is intentionally a one-off sync.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function applyUser(next: SafeUser) {
    setUser(next);
    setGoalsText(next.profile.goals.join("\n"));
    setFocus(next.profile.focus);
    setMissionNotes(next.profile.missionNotes ?? "");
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
      if (!res.ok) throw new Error(tError(json, "body.saveFailed"));
      setUser(json.user);
      setSaved(true);
      setTimeout(() => setSaved(false), 2200);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("body.saveFailed"));
    } finally {
      setSaving(false);
    }
  }

  /** Switches the UI immediately, then saves the choice to the account. */
  async function changeLanguage(next: Locale) {
    if (next === locale) return;
    setLocale(next);
    await patch({ language: next });
    // Server-rendered bits (the <html lang> attribute) need a refresh to catch up.
    router.refresh();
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
          <h2 className="text-[1.125rem] font-normal">{t("profile.welcomeTitle")}</h2>
          <p className="mt-1.5 text-[0.9375rem] text-muted-foreground">
            {t("profile.welcomeBody")}
          </p>
        </div>
      )}

      {/* 2x2 on the smallest phones, one row from 360px up. */}
      <div className="mb-4 grid grid-cols-2 gap-2 xs:grid-cols-4 xs:gap-2.5">
        <Stat label={t("profile.streak")} value={String(user.stats.streak)} />
        <Stat label={t("profile.best")} value={String(user.stats.longestStreak)} />
        <Stat
          label={t("profile.missions")}
          value={String(user.stats.totalMissionsDone)}
        />
        <Stat label={t("profile.xp")} value={String(user.stats.xp)} />
      </div>

      {/* Sits first for accounts with no key — nothing else works without it. */}
      <div className="mb-4">
        <ApiKeyCard user={user} onSaved={setUser} />
      </div>

      <div className="mb-4">
        <LevelCard xp={user.stats.xp} />
      </div>

      <div className="mb-4">
        <BodyCard user={user} onSaved={setUser} />
      </div>

      <section className="clay mb-4 p-5">
        <h2 className="text-[1.25rem] font-normal">{t("profile.goalsHeading")}</h2>
        <p className="mt-1 mb-3 text-[0.875rem] text-muted-foreground">
          {t("profile.goalsHint")}
        </p>
        <label htmlFor="goals" className="sr-only">
          {t("profile.goalsLabel")}
        </label>
        <textarea
          id="goals"
          rows={5}
          value={goalsText}
          onChange={(e) => setGoalsText(e.target.value)}
          placeholder={t("profile.goalsPlaceholder")}
          className="clay-input resize-none leading-relaxed"
        />

        <label htmlFor="focus" className="mt-4 mb-2 block text-[0.9375rem] font-bold">
          {t("profile.focusLabel")}
        </label>
        <textarea
          id="focus"
          rows={2}
          value={focus}
          onChange={(e) => setFocus(e.target.value)}
          placeholder={t("profile.focusPlaceholder")}
          maxLength={FOCUS_MAX_LENGTH}
          className="clay-input resize-none leading-relaxed"
        />

        <label
          htmlFor="mission-notes"
          className="mt-4 mb-1 block text-[0.9375rem] font-bold"
        >
          {t("profile.missionNotesLabel")}
        </label>
        <p
          id="mission-notes-hint"
          className="mb-2 text-[0.8125rem] text-muted-foreground"
        >
          {t("profile.missionNotesHint")}
        </p>
        <textarea
          id="mission-notes"
          rows={4}
          value={missionNotes}
          onChange={(e) => setMissionNotes(e.target.value)}
          placeholder={t("profile.missionNotesPlaceholder")}
          aria-describedby="mission-notes-hint"
          maxLength={MISSION_NOTES_MAX_LENGTH}
          className="clay-input resize-none leading-relaxed"
        />

        <button
          onClick={() => patch({ goals: goalsText.split("\n"), focus, missionNotes })}
          disabled={saving}
          className="clay-btn mt-4 w-full"
        >
          {saving
            ? t("common.saving")
            : saved
              ? t("common.saved")
              : t("profile.saveGoals")}
        </button>
      </section>

      <section className="clay mb-4 p-5">
        <h2 className="text-[1.25rem] font-normal">{t("profile.difficulty")}</h2>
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
                <span className="block text-[1rem] font-bold">{t(option.label)}</span>
                <span className="block text-[0.8125rem] text-muted-foreground">
                  {t(option.hint)}
                </span>
              </button>
            );
          })}
        </div>

        <label htmlFor="count" className="mt-5 mb-2 block text-[0.9375rem] font-bold">
          {t("profile.perDay")}{" "}
          <span className="text-brand">{user.profile.missionsPerDay}</span>
        </label>
        <input
          id="count"
          type="range"
          min={MISSIONS_PER_DAY_MIN}
          max={MISSIONS_PER_DAY_MAX}
          step={1}
          value={user.profile.missionsPerDay}
          onChange={(e) => patch({ missionsPerDay: Number(e.target.value) })}
          className="h-11 w-full accent-[var(--c-primary)]"
        />
        <p className="text-[0.8125rem] text-muted-foreground">
          {t("profile.perDayHint")}
        </p>
      </section>

      <section className="clay mb-4 p-5">
        <h2 className="text-[1.25rem] font-normal">{t("profile.language")}</h2>
        <p className="mt-1 mb-3 text-[0.875rem] text-muted-foreground">
          {t("profile.languageHint")}
        </p>
        <div
          role="radiogroup"
          aria-label={t("profile.language")}
          className="clay-sunk flex gap-1.5 p-1.5"
        >
          {LOCALES.map((option) => {
            const active = locale === option;
            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={active}
                lang={option}
                onClick={() => changeLanguage(option)}
                className={`tap flex-1 rounded-[16px] px-3 text-[0.9375rem] font-bold transition-colors duration-200 ${
                  active ? "clay text-brand" : "text-muted-foreground"
                }`}
              >
                {LOCALE_NAMES[option]}
              </button>
            );
          })}
        </div>
      </section>

      <section className="clay mb-4 p-5">
        <h2 className="text-[1.25rem] font-normal">{t("theme.heading")}</h2>
        <p className="mt-1 mb-3 text-[0.875rem] text-muted-foreground">
          {t("theme.hint")}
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
        {t("profile.signOut")}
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
