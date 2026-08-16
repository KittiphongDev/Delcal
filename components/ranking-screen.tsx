"use client";

import { ThemeToggle } from "./theme";
import { LevelCard } from "./level-card";
import { FlameIcon } from "./icons";
import { useT } from "./i18n-provider";
import { tierForLevel } from "@/lib/levels";
import type { Leaderboard, LeaderboardEntry } from "@/lib/leaderboard";

export function RankingScreen({ board }: { board: Leaderboard }) {
  const t = useT();
  const inTop = board.top.some((entry) => entry.isYou);

  return (
    <main className="safe-top px-4 pb-4 xs:px-5">
      <header className="mb-5 flex items-start justify-between gap-3">
        <div>
          <p className="text-[0.875rem] font-bold tracking-wide text-muted-foreground uppercase">
            {t("rank.subtitle", { count: board.totalPlayers })}
          </p>
          <h1 className="mt-1 text-[2rem] leading-tight font-normal">
            {t("rank.title")}
          </h1>
        </div>
        <ThemeToggle className="mt-1 h-11 w-11 shrink-0" />
      </header>

      <div className="mb-4">
        <LevelCard xp={board.you.xp} />
      </div>

      {board.top.length === 0 ? (
        <p className="clay p-6 text-center text-[0.9375rem] text-muted-foreground">
          {t("rank.empty")}
        </p>
      ) : (
        <ol className="flex flex-col gap-2.5">
          {board.top.map((entry, i) => (
            <li
              key={`${entry.rank}-${entry.name}`}
              className="rise"
              style={{ animationDelay: `${Math.min(i * 45, 300)}ms` }}
            >
              <Row entry={entry} />
            </li>
          ))}
        </ol>
      )}

      {/* Outside the top slice: pin the viewer's own standing below the list. */}
      {!inTop && board.top.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-center text-[0.8125rem] text-muted-foreground">
            {t("rank.outsideTop", { limit: board.top.length })}
          </p>
          <Row entry={board.you} />
        </div>
      )}
    </main>
  );
}

function Row({ entry }: { entry: LeaderboardEntry }) {
  const t = useT();
  const tier = tierForLevel(entry.level);
  const medal =
    entry.rank === 1 ? "medal-1" : entry.rank === 2 ? "medal-2" : entry.rank === 3 ? "medal-3" : null;

  return (
    <div
      className={`clay flex items-center gap-3 p-3.5 ${
        entry.isYou ? "ring-2 ring-primary" : ""
      }`}
    >
      {/* Rank badge — medals for the top three, sunken chip for everyone else. */}
      <span
        className={`grid h-11 w-11 shrink-0 place-items-center rounded-[16px] font-display text-[1.0625rem] ${
          medal ?? "clay-sunk text-muted-foreground"
        }`}
        aria-hidden="true"
      >
        {entry.rank}
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span className="truncate text-[1.0625rem] font-bold">{entry.name}</span>
          {entry.isYou && (
            <span className="shrink-0 text-[0.75rem] font-bold text-brand">
              {t("rank.you")}
            </span>
          )}
        </span>
        <span className="mt-0.5 flex items-center gap-2 text-[0.8125rem]">
          <span className={`font-bold ${tier.tone}`}>
            {t("level.short", { level: entry.level })} · {t(tier.key)}
          </span>
          {entry.streak > 0 && (
            <span className="flex items-center gap-0.5 text-muted-foreground">
              <FlameIcon width={13} height={13} />
              {t("rank.streakDays", { days: entry.streak })}
            </span>
          )}
        </span>
      </span>

      <span className="font-display shrink-0 text-[1.125rem] text-brand">
        {entry.xp}
        <span className="ml-0.5 text-[0.75rem] text-muted-foreground">XP</span>
      </span>

      {/* Rank is conveyed visually by the badge; state it for screen readers. */}
      <span className="sr-only">{t("rank.hash", { rank: entry.rank })}</span>
    </div>
  );
}
