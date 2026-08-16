"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChatIcon, TargetIcon, TrophyIcon, UserIcon } from "./icons";
import { useT } from "./i18n-provider";
import type { TranslationKey } from "@/lib/i18n";

/** Four primary destinations — still inside the 5-tab limit. */
const TABS: { href: string; label: TranslationKey; Icon: typeof TargetIcon }[] = [
  { href: "/today", label: "nav.today", Icon: TargetIcon },
  { href: "/coach", label: "nav.coach", Icon: ChatIcon },
  { href: "/ranking", label: "nav.ranking", Icon: TrophyIcon },
  { href: "/profile", label: "nav.profile", Icon: UserIcon },
];

export function TabBar() {
  const pathname = usePathname();
  const t = useT();

  return (
    <nav
      aria-label={t("nav.label")}
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-border/60 bg-background/85 px-3 pt-2 backdrop-blur-xl"
    >
      <ul className="mx-auto flex max-w-md items-stretch gap-2">
        {TABS.map(({ href, label, Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`tap clay-press flex h-14 flex-col items-center justify-center gap-1 rounded-[18px] transition-colors duration-200 ${
                  active ? "clay text-brand" : "text-muted-foreground"
                }`}
              >
                <Icon width={22} height={22} />
                <span className="text-[0.6875rem] font-bold tracking-wide">
                  {t(label)}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
