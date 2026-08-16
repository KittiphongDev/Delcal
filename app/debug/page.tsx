import { DebugScreen } from "@/components/debug-screen";

export const metadata = { title: "Debug · Delcal" };
export const dynamic = "force-dynamic";

/**
 * Diagnostic readout for layout bugs that only reproduce on a real device.
 * Public on purpose — it shows no user data, just viewport measurements.
 */
export default function DebugPage() {
  return <DebugScreen builtAt={new Date().toISOString()} />;
}
