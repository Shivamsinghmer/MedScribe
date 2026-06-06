import { auth, clerkClient } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db/mongoose";
import User from "@/lib/db/models/User";

export async function GET() {
  const { userId, sessionClaims } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  // If publicMetadata.role is already baked into the JWT, go straight to the
  // right page — no need to call updateUserMetadata again.
  const existingRole = sessionClaims?.metadata?.role;
  if (existingRole) {
    redirect(existingRole === "doctor" ? "/dashboard" : "/home");
  }

  // Fetch fresh user data from Clerk to read unsafeMetadata.role
  const clerk = await clerkClient();
  const clerkUser = await clerk.users.getUser(userId);
  const role = clerkUser.unsafeMetadata?.role || clerkUser.publicMetadata?.role || "patient";

  // Update publicMetadata only if it isn't already set (avoids 429s on retries)
  if (!clerkUser.publicMetadata?.role) {
    try {
      await clerk.users.updateUserMetadata(userId, {
        publicMetadata: { role },
      });
    } catch (err) {
      // 429 rate-limit or transient error — still continue to /auth/ready
      // which will read from the Clerk client directly
      console.warn("updateUserMetadata failed:", err?.message);
    }
  }

  // Seed MongoDB — non-fatal
  try {
    await connectDB();
    const email = clerkUser.emailAddresses?.[0]?.emailAddress || "";
    const name =
      [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || email;
    // Ensure the unique index on clerkId exists so a race between this route
    // and any other writer can't create duplicate User records.
    await User.collection.createIndex({ clerkId: 1 }, { unique: true });
    await User.findOneAndUpdate(
      { clerkId: userId },
      { $set: { role, name, email } },
      { upsert: true, returnDocument: "after" }
    );
  } catch (err) {
    console.error("DB seed error:", err.message);
  }

  // Redirect to client-side ready page which waits for Clerk's session to
  // reflect the new publicMetadata before navigating to the dashboard/home.
  redirect(`/auth/ready?role=${role}`);
}
