import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { getLeaderboard } from "@/lib/leaderboard";
import { RankingScreen } from "@/components/ranking-screen";

export const metadata = { title: "Ranking · Delcal" };
export const dynamic = "force-dynamic";

export default async function RankingPage() {
  const user = await currentUser();
  if (!user) redirect("/login");

  // Rendered on the server: the standings are in the HTML, so there's no
  // second round trip and no loading state.
  const board = await getLeaderboard(user);
  return <RankingScreen board={board} />;
}
