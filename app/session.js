import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connectDb } from "@server/db";
import { current } from "@server/modules/auth/service";

export async function requireSession() {
  const token = (await cookies()).get("session")?.value;
  if (!token) redirect("/login");
  await connectDb();
  const user = await current(token, process.env.JWT_SECRET);
  if (!user) redirect("/login");
  return user;
}
