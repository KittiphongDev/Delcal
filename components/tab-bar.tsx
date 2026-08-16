"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChatIcon, TargetIcon, UserIcon } from "./icons";

/** Three primary destinations — well inside the 5-tab limit. */
const TABS = [
  { href: "/today", label: "Today", Icon: TargetIcon },
  { href: "/coach", label: "Coach", Icon: ChatIcon },
  { href: "/profile", label: "Profile", Icon: UserIcon },
];

export function TabBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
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
                <span className="text-[0.6875rem] font-bold tracking-wide">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
