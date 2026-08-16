import bcrypt from "bcryptjs";
import { users } from "@/lib/db";
import { setSessionCookie, toSafeUser } from "@/lib/auth";
import { fail, handler, ok, readJson } from "@/lib/api";

export const runtime = "nodejs";

interface Body {
  email: string;
  password: string;
  timezone: string;
}

export const POST = handler(async (req: Request) => {
  const body = await readJson<Body>(req);
  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";

  if (!email || !password) return fail("Enter your email and password.");

  const col = await users();
  const user = await col.findOne({ email });

  // Same message either way so the form can't be used to enumerate accounts.
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return fail("Wrong email or password.", 401);
  }

  // Keep the timezone fresh — it decides when the user's day rolls over.
  if (body.timezone && body.timezone !== user.profile.timezone) {
    await col.updateOne({ _id: user._id }, { $set: { "profile.timezone": body.timezone } });
    user.profile.timezone = body.timezone;
  }

  await setSessionCookie(user._id.toHexString());
  return ok({ user: toSafeUser(user) });
});
