"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BodyCard } from "./body-card";
import { ThemeToggle } from "./theme";
import { BoltIcon, CATEGORY_ICONS, CheckIcon, FlameIcon, RefreshIcon } from "./icons";
import { useI18n, useT } from "./i18n-provider";
import { levelFromXp } from "@/lib/levels";
import { CATEGORY_KEYS, type MissionCategory, type SafeUser } from "@/lib/types";
import type { TranslationKey } from "@/lib/i18n";

interface Mission {
  id: string;
  title: string;
  detail: string;
  category: MissionCategory;
  xp: number;
  done: boolean;
}

interface Day {
  date: string;
  theme: string;
  missions: Mission[];
}

interface Payload {
  day: Day;
  pretty: string;
  user: SafeUser;
  streak: number;
}

export function TodayScreen() {
  const { t, tError } = useI18n();
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [regenerating, setRegenerating] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/missions", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(tError(json, "today.loadFailed"));
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("today.loadFailed"));
    }
  }, [t, tError]);

  useEffect(() => {
    load();
  }, [load]);

  async function toggle(mission: Mission) {
    if (!data) return;
    const next = !mission.done;

    // Optimistic — the checkbox must never feel laggy.
    setData({
      ...data,
      day: {
        ...data.day,
        missions: data.day.missions.map((m) =>
          m.id === mission.id ? { ...m, done: next } : m,
        ),
      },
    });

    try {
      const res = await fetch("/api/missions/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ missionId: mission.id, done: next, date: data.day.date }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(tError(json, "today.saveFailed"));
      setData((prev) =>
        prev
          ? { ...prev, day: json.day, streak: json.streak, user: { ...prev.user, stats: json.stats } }
          : prev,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : t("today.saveFailed"));
      load(); // roll back to server truth
    }
  }

  async function regenerate() {
    setRegenerating(true);
    setNotice(null);
    setError(null);
    try {
      const res = await fetch("/api/missions/regenerate", { method: "POST" });
      const json = await res.json();
      if (!res.ok) {
        setNotice(tError(json, "today.regenerateFailed"));
        return;
      }
      setData((prev) => (prev ? { ...prev, day: json.day } : prev));
    } catch {
      setNotice(t("today.regenerateFailed"));
    } finally {
      setRegenerating(false);
    }
  }

  if (error && !data) {
    return (
      <Shell>
        <div className="clay mt-8 p-6 text-center">
          <p className="font-semibold text-destructive">{error}</p>
          <button onClick={load} className="clay-btn clay-btn-ghost mt-4">
            {t("common.tryAgain")}
          </button>
        </div>
      </Shell>
    );
  }

  if (!data) return <Skeleton />;

  const { day, pretty, user, streak } = data;
  const doneCount = day.missions.filter((m) => m.done).length;
  const total = day.missions.length;
  const allDone = total > 0 && doneCount === total;
  const pct = total ? Math.round((doneCount / total) * 100) : 0;

  return (
    <Shell>
      <header className="mb-5 flex items-start justify-between gap-3">
        <div>
          <p className="text-[0.875rem] font-bold tracking-wide text-muted-foreground uppercase">
            {pretty}
          </p>
          <h1 className="mt-1 text-[2rem] leading-tight font-normal">
            {t(greetingKey())}, {user.name.split(" ")[0]}
          </h1>
        </div>
        <ThemeToggle className="mt-1 h-11 w-11 shrink-0" />
      </header>

      <div className="mb-4 flex gap-2 xs:gap-2.5">
        <ScoreCard
          icon={<FlameIcon width={18} height={18} />}
          label={t("today.streak")}
          value={String(streak)}
          suffix={t(streak === 1 ? "today.day" : "today.days")}
        />
        <ScoreCard
          icon={<BoltIcon width={18} height={18} />}
          label={t("today.xp")}
          value={String(user.stats.xp)}
          suffix={t("level.short", { level: levelFromXp(user.stats.xp) })}
        />
        <ScoreCard label={t("today.today")} value={`${doneCount}/${total}`} />
      </div>

      <div className="mb-4">
        <BodyCard
          user={user}
          onSaved={(updated) =>
            setData((prev) => (prev ? { ...prev, user: updated } : prev))
          }
        />
      </div>

      <section className="clay mb-4 p-5" aria-labelledby="today-theme">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="today-theme" className="text-[1.25rem] font-normal">
            {day.theme}
          </h2>
          <span className="text-[0.875rem] font-bold text-muted-foreground">{pct}%</span>
        </div>

        {/* Progress bar carries a text label too — never colour alone. */}
        <div
          role="progressbar"
          aria-valuenow={doneCount}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-label={t("today.progressLabel", { done: doneCount, total })}
          className="clay-sunk mt-3 h-3 overflow-hidden rounded-full"
        >
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-500 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>

        {allDone && (
          <p className="mt-3 flex items-center gap-2 text-[0.9375rem] font-bold text-brand-accent">
            <CheckIcon width={18} height={18} />
            {t("today.allDone")}
          </p>
        )}
      </section>

      <ul className="flex flex-col gap-3">
        {day.missions.map((mission, i) => (
          <li
            key={mission.id}
            className="rise"
            style={{ animationDelay: `${Math.min(i * 60, 300)}ms` }}
          >
            <MissionCard mission={mission} onToggle={() => toggle(mission)} />
          </li>
        ))}
      </ul>

      {notice && (
        <p
          role="status"
          className="clay-sunk mt-4 px-4 py-3 text-center text-[0.875rem] font-semibold text-muted-foreground"
        >
          {notice}
        </p>
      )}

      <div className="mt-5 flex flex-col gap-3">
        <button
          onClick={regenerate}
          disabled={regenerating}
          className="clay-btn clay-btn-ghost w-full text-[0.9375rem]"
        >
          <RefreshIcon
            width={18}
            height={18}
            className={regenerating ? "animate-spin" : ""}
          />
          {t(regenerating ? "today.regenerating" : "today.regenerate")}
        </button>

        <Link href="/coach" className="clay-btn clay-btn-accent w-full text-[0.9375rem]">
          {t("today.talkToCoach")}
        </Link>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-center text-[0.875rem] font-semibold text-destructive">
          {error}
        </p>
      )}
    </Shell>
  );
}

function MissionCard({
  mission,
  onToggle,
}: {
  mission: Mission;
  onToggle: () => void;
}) {
  const t = useT();
  const Icon = CATEGORY_ICONS[mission.category] ?? CATEGORY_ICONS.discipline;

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={mission.done}
      className={`clay clay-press flex w-full items-start gap-3.5 p-4 text-left ${
        mission.done ? "opacity-70" : ""
      }`}
    >
      {/* Checkbox: state is shape + tick, not colour alone. */}
      <span
        aria-hidden="true"
        className={`grid h-11 w-11 shrink-0 place-items-center rounded-[16px] transition-colors duration-200 ${
          mission.done
            ? "bg-accent text-on-accent"
            : "clay-sunk text-muted-foreground"
        }`}
      >
        {mission.done ? <CheckIcon width={22} height={22} /> : <Icon width={20} height={20} />}
      </span>

      <span className="min-w-0 flex-1">
        <span
          className={`block text-[1.0625rem] leading-snug font-bold text-balance ${
            mission.done ? "line-through decoration-2" : ""
          }`}
        >
          {mission.title}
        </span>
        <span className="mt-1 block text-[0.875rem] leading-snug text-muted-foreground">
          {mission.detail}
        </span>
        <span className="mt-2 flex items-center gap-2">
          <span className="clay-sunk rounded-full px-2.5 py-1 text-[0.6875rem] font-bold tracking-wide text-muted-foreground uppercase">
            {t(CATEGORY_KEYS[mission.category] ?? "category.discipline")}
          </span>
          <span className="text-[0.75rem] font-bold text-brand">
            {t("today.xpBadge", { xp: mission.xp })}
          </span>
        </span>
      </span>
    </button>
  );
}

function ScoreCard({
  icon,
  label,
  value,
  suffix,
}: {
  icon?: React.ReactNode;
  label: string;
  value: string;
  suffix?: string;
}) {
  return (
    <div className="clay flex min-w-0 flex-1 flex-col items-center justify-center px-1.5 py-3 xs:px-2">
      <span className="flex items-center gap-1 text-[0.625rem] font-bold tracking-wide text-muted-foreground uppercase xs:text-[0.6875rem]">
        {/* The icon is decorative; drop it on the narrowest phones. */}
        {icon && <span className="hidden xs:inline-flex">{icon}</span>}
        {label}
      </span>
      <span className="font-display mt-1 text-[1.5rem] leading-none xs:text-[1.625rem]">
        {value}
      </span>
      {suffix && <span className="text-[0.6875rem] text-muted-foreground">{suffix}</span>}
    </div>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <main className="safe-top px-4 pb-4 xs:px-5">{children}</main>;
}

/** Reserves the real layout so there's no shift when data lands. */
function Skeleton() {
  const t = useT();
  return (
    <Shell>
      <div className="mb-5 h-[4.5rem] w-3/4 animate-pulse rounded-2xl bg-muted" />
      <div className="mb-4 flex gap-2.5">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-[4.75rem] flex-1 animate-pulse rounded-[22px] bg-muted" />
        ))}
      </div>
      <div className="mb-4 h-[7rem] animate-pulse rounded-[22px] bg-muted" />
      <div className="flex flex-col gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-[7.5rem] animate-pulse rounded-[22px] bg-muted" />
        ))}
      </div>
      <p className="mt-6 text-center text-[0.9375rem] text-muted-foreground">
        {t("today.building")}
      </p>
    </Shell>
  );
}

function greetingKey(): TranslationKey {
  const hour = new Date().getHours();
  if (hour < 5) return "today.greeting.night";
  if (hour < 12) return "today.greeting.morning";
  if (hour < 18) return "today.greeting.afternoon";
  return "today.greeting.evening";
}
