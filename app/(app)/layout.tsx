import { TabBar } from "@/components/tab-bar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-md">
      {/* Clears the 77px tab bar. Flat value — reading the safe-area inset
          left an empty strip under the bar on iOS. Kept in step with the
          coach composer's bottom offset. */}
      <div className="min-h-svh pb-[5.5rem]">{children}</div>
      <TabBar />
    </div>
  );
}
