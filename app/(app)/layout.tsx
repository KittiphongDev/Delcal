import { TabBar } from "@/components/tab-bar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-md">
      {/* Bottom padding clears the fixed tab bar plus the home indicator. */}
      <div className="min-h-svh pb-[calc(5.5rem+env(safe-area-inset-bottom))]">
        {children}
      </div>
      <TabBar />
    </div>
  );
}
