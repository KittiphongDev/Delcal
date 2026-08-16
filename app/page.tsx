import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { COOKIE_NAME, readSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function Home() {
  const jar = await cookies();
  const userId = await readSession(jar.get(COOKIE_NAME)?.value);
  redirect(userId ? "/today" : "/login");
}
