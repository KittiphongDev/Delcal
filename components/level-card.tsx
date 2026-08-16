"use client";

import { levelProgress, tierForLevel, xpForLevel } from "@/lib/levels";
import { useT } from "./i18n-provider";

/** The viewer's level, tier and progress toward the next level. */
export function LevelCard({ xp }: { xp: number }) {
  const t = useT();
  const progress = levelProgress(xp);
  const tier = tierForLevel(progress.level);

  return (
    <section className="clay p-5">
      <div className="flex items-center gap-4">
        <div className="clay-sunk grid h-16 w-16 shrink-0 place-items-center rounded-[20px]">
          <span className="font-display text-[1.75rem] leading-none">
            {progress.level}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <p className={`font-display text-[1.25rem] leading-tight ${tier.tone}`}>
            {t(tier.key)}
          </p>
          <p className="text-[0.875rem] text-muted-foreground">
            {t("level.label", { level: progress.level })} · {xp} XP
          </p>
        </div>
      </div>

      <div
        role="progressbar"
        aria-valuenow={progress.into}
        aria-valuemin={0}
        aria-valuemax={progress.span}
        aria-label={t("level.toNext", {
          remaining: progress.remaining,
          next: progress.level + 1,
        })}
        className="clay-sunk mt-4 h-3 overflow-hidden rounded-full"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out"
          style={{ width: `${progress.pct}%` }}
        />
      </div>

      <p className="mt-2 text-[0.8125rem] text-muted-foreground">
        {t("level.toNext", {
          remaining: progress.remaining,
          next: progress.level + 1,
        })}
        <span className="sr-only">
          {" "}
          ({xp} / {xpForLevel(progress.level + 1)} XP)
        </span>
      </p>
    </section>
  );
}
