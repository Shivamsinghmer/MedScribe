import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export async function GET() {
  const { sessionClaims } = await auth();
  const role = sessionClaims?.metadata?.role;

  if (role === "doctor") redirect("/dashboard");
  if (role === "patient") redirect("/home");
  redirect("/");
}
