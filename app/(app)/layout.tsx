import { TabBar } from "@/components/tab-bar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-md">
      {/* Clears the tab bar. Kept in step with the coach composer's offset. */}
      <div className="min-h-svh pb-[calc(5.5rem+var(--safe-b))]">{children}</div>
      <TabBar />
    </div>
  );
}
