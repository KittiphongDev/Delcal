import { TabBar } from "@/components/tab-bar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-md">
      {/* Bottom padding clears the fixed tab bar plus the home indicator.
          --safe-b is 0 in a browser tab, where Safari's toolbar already
          covers that strip. */}
      <div className="min-h-svh pb-[calc(5.5rem+var(--safe-b))]">{children}</div>
      <TabBar />
    </div>
  );
}
