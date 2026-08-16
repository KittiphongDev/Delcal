"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { MoonIcon, SunIcon } from "./icons";
import { useT } from "./i18n-provider";
import type { TranslationKey } from "@/lib/i18n";

/** What the user chose. "system" follows the device setting. */
export type ThemePref = "system" | "dark" | "light";
/** What is actually painted. */
export type Theme = "dark" | "light";

export const STORAGE_KEY = "delcal-theme";
const BAR_COLOR: Record<Theme, string> = { dark: "#14110c", light: "#fffbeb" };

/**
 * Runs before first paint so the app never flashes the wrong theme.
 * No stored choice → follow the device; if the device reports nothing, dark.
 */
export const themeBootScript = `(function(){var d=document.documentElement;function r(){try{var p=localStorage.getItem(${JSON.stringify(
  STORAGE_KEY,
)});if(p==="light"||p==="dark"){d.setAttribute("data-theme",p);return;}}catch(e){}
var l=window.matchMedia&&window.matchMedia("(prefers-color-scheme: light)").matches;d.setAttribute("data-theme",l?"light":"dark");}
r();try{window.matchMedia("(prefers-color-scheme: light)").addEventListener("change",r);}catch(e){}})();`;

interface ThemeState {
  /** The currently painted theme. */
  theme: Theme;
  /** The user's stored preference. */
  pref: ThemePref;
  setPref: (pref: ThemePref) => void;
  /** Flips to the opposite of what's on screen and pins it. */
  toggle: () => void;
}

const ThemeContext = createContext<ThemeState>({
  theme: "dark",
  pref: "system",
  setPref: () => {},
  toggle: () => {},
});

function systemTheme(): Theme {
  if (typeof window === "undefined" || !window.matchMedia) return "dark";
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

function readPref(): ThemePref {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    // Storage blocked (private browsing) — fall through to system.
  }
  return "system";
}

function paint(theme: Theme) {
  const root = document.documentElement;

  // Suppress transitions across the swap, then restore them next frame.
  root.classList.add("theme-switching");
  root.setAttribute("data-theme", theme);
  void root.offsetHeight; // force the new values to be applied synchronously
  // setTimeout, not requestAnimationFrame: rAF is paused while the tab is
  // hidden, which would leave transitions disabled indefinitely.
  setTimeout(() => root.classList.remove("theme-switching"), 0);

  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", BAR_COLOR[theme]);
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Matches the boot script's default; corrected from the DOM on mount.
  const [theme, setTheme] = useState<Theme>("dark");
  const [pref, setPrefState] = useState<ThemePref>("system");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    if (current === "light" || current === "dark") setTheme(current);
    setPrefState(readPref());
  }, []);

  // Track the device setting, but only while the user hasn't pinned a theme.
  useEffect(() => {
    if (pref !== "system" || !window.matchMedia) return;
    const query = window.matchMedia("(prefers-color-scheme: light)");
    const onChange = () => {
      const next = systemTheme();
      paint(next);
      setTheme(next);
    };
    onChange();
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [pref]);

  const setPref = useCallback((next: ThemePref) => {
    setPrefState(next);
    try {
      if (next === "system") localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Theme just won't persist across sessions.
    }
    const applied = next === "system" ? systemTheme() : next;
    paint(applied);
    setTheme(applied);
  }, []);

  const toggle = useCallback(() => {
    setPref(
      (document.documentElement.getAttribute("data-theme") === "light"
        ? "dark"
        : "light") as ThemePref,
    );
  }, [setPref]);

  return (
    <ThemeContext.Provider value={{ theme, pref, setPref, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const t = useT();
  const goingTo = theme === "dark" ? t("theme.light") : t("theme.dark");

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={t("theme.switchTo", { theme: goingTo })}
      className={`clay clay-press tap grid place-items-center rounded-full text-brand ${className}`}
    >
      {theme === "dark" ? (
        <SunIcon width={20} height={20} />
      ) : (
        <MoonIcon width={20} height={20} />
      )}
    </button>
  );
}

const PREF_OPTIONS: { value: ThemePref; label: TranslationKey }[] = [
  { value: "system", label: "theme.device" },
  { value: "light", label: "theme.light" },
  { value: "dark", label: "theme.dark" },
];

/** Segmented control for Settings — lets the user hand control back to the device. */
export function ThemePicker() {
  const { pref, setPref } = useTheme();
  const t = useT();

  return (
    <div
      role="radiogroup"
      aria-label={t("theme.heading")}
      className="clay-sunk flex gap-1.5 p-1.5"
    >
      {PREF_OPTIONS.map((option) => {
        const active = pref === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setPref(option.value)}
            className={`tap flex-1 rounded-[16px] px-3 text-[0.9375rem] font-bold transition-colors duration-200 ${
              active
                ? "clay text-brand"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t(option.label)}
          </button>
        );
      })}
    </div>
  );
}
