import { TabBar } from "@/components/tab-bar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-md">
      {/* min-h-dvh, not svh: in a standalone PWA svh stops short of the top
          safe area, leaving short pages shorter than the screen and stranding
          the fixed tab bar above the bottom edge.
          The padding clears the bar, in step with the coach composer. */}
      <div className="min-h-dvh pb-[calc(5.5rem+var(--safe-b))]">{children}</div>
      <TabBar />
    </div>
  );
}
