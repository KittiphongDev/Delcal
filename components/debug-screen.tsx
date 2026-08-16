"use client";

import { useEffect, useRef, useState } from "react";

interface Row {
  label: string;
  value: string;
  /** Highlight the numbers that decide the tab-bar bug. */
  key?: boolean;
}

export function DebugScreen({ builtAt }: { builtAt: string }) {
  const [rows, setRows] = useState<Row[]>([]);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const read = () => {
      const cs = getComputedStyle(document.documentElement);
      const probe = document.createElement("div");
      // Resolve the raw env() values, independent of our own CSS.
      probe.style.cssText =
        "position:fixed;visibility:hidden;" +
        "padding-top:env(safe-area-inset-top,0px);" +
        "padding-bottom:env(safe-area-inset-bottom,0px);" +
        "padding-left:env(safe-area-inset-left,0px);" +
        "padding-right:env(safe-area-inset-right,0px);";
      document.body.appendChild(probe);
      const env = getComputedStyle(probe);
      const insets = {
        top: env.paddingTop,
        bottom: env.paddingBottom,
        left: env.paddingLeft,
        right: env.paddingRight,
      };
      probe.remove();

      const bar = barRef.current?.getBoundingClientRect();
      const mode = window.matchMedia("(display-mode: standalone)").matches
        ? "standalone (added to home screen)"
        : window.matchMedia("(display-mode: fullscreen)").matches
          ? "fullscreen"
          : "browser tab";

      const next: Row[] = [
        { label: "display mode", value: mode, key: true },
        { label: "env safe-area-inset-bottom", value: insets.bottom, key: true },
        { label: "--safe-b (what the app uses)", value: cs.getPropertyValue("--safe-b").trim() || "(unset)", key: true },
        {
          label: "gap under test bar",
          value: bar ? `${Math.round(window.innerHeight - bar.bottom)}px` : "-",
          key: true,
        },
        { label: "env safe-area-inset-top", value: insets.top },
        { label: "window.innerHeight", value: `${window.innerHeight}px` },
        { label: "visualViewport height", value: window.visualViewport ? `${Math.round(window.visualViewport.height)}px` : "n/a" },
        { label: "screen.height", value: `${window.screen.height}px` },
        { label: "100svh", value: measure("100svh") },
        { label: "100dvh", value: measure("100dvh") },
        { label: "100lvh", value: measure("100lvh") },
        { label: "document scrollHeight", value: `${document.documentElement.scrollHeight}px` },
        { label: "page scrollable?", value: document.documentElement.scrollHeight > window.innerHeight ? "yes" : "no", key: true },
        { label: "devicePixelRatio", value: String(window.devicePixelRatio) },
        { label: "build served at", value: builtAt.slice(0, 19).replace("T", " ") + " UTC" },
      ];
      setRows(next);
    };

    read();
    window.addEventListener("resize", read);
    window.visualViewport?.addEventListener("resize", read);
    window.addEventListener("scroll", read, { passive: true });
    return () => {
      window.removeEventListener("resize", read);
      window.visualViewport?.removeEventListener("resize", read);
      window.removeEventListener("scroll", read);
    };
  }, [builtAt]);

  return (
    <main className="mx-auto w-full max-w-md px-4 pt-10 pb-40">
      <h1 className="text-[1.5rem] font-normal">Layout debug</h1>
      <p className="mt-1 mb-4 text-[0.875rem] text-muted-foreground">
        Screenshot this whole screen and send it back.
      </p>

      <dl className="clay divide-y divide-border/60 p-4 text-[0.9375rem]">
        {rows.map((r) => (
          <div key={r.label} className="flex items-baseline justify-between gap-3 py-2">
            <dt className={r.key ? "font-bold" : "text-muted-foreground"}>{r.label}</dt>
            <dd
              className={`font-display shrink-0 tabular-nums ${r.key ? "text-brand text-[1.0625rem]" : ""}`}
            >
              {r.value}
            </dd>
          </div>
        ))}
      </dl>

      <p className="mt-4 text-[0.8125rem] text-muted-foreground">
        The magenta bar below is a copy of the tab bar. If a strip of page
        background shows underneath it, that is the bug.
      </p>

      {/* Deliberately garish so any gap beneath it is unmistakable. */}
      <div
        ref={barRef}
        className="safe-bottom fixed inset-x-0 bottom-0 z-50 px-3 pt-2"
        style={{ background: "magenta" }}
      >
        <div className="mx-auto flex h-14 max-w-md items-center justify-center rounded-[18px] bg-black/70 text-[0.875rem] font-bold text-white">
          test bar — nothing should show below this block
        </div>
      </div>
    </main>
  );
}

function measure(unit: string): string {
  const el = document.createElement("div");
  el.style.cssText = `position:fixed;visibility:hidden;height:${unit};`;
  document.body.appendChild(el);
  const h = `${Math.round(el.getBoundingClientRect().height)}px`;
  el.remove();
  return h;
}
