import { connectDB } from "@/lib/db/mongoose";
import User from "@/lib/db/models/User";
import { auth, clerkClient } from "@clerk/nextjs/server";

export async function POST(request) {
  try {
    const { userId } = await auth();
    if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { role, name, email, ...rest } = body;

    await connectDB();

    const existing = await User.findOne({ clerkId: userId });
    if (existing) {
      return Response.json({ user: existing });
    }

    const user = await User.create({ clerkId: userId, role, name, email, ...rest });

    // Update Clerk metadata with role
    const clerk = await clerkClient();
    await clerk.users.updateUserMetadata(userId, {
      publicMetadata: { role },
    });

    return Response.json({ user });
  } catch (err) {
    console.error("User POST error:", err);
    return Response.json({ error: "Failed" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const user = await User.findOne({ clerkId: userId }).lean();
    return Response.json({ user });
  } catch (err) {
    return Response.json({ error: "Failed" }, { status: 500 });
  }
}
