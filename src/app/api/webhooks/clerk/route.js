import { connectDB } from "@/lib/db/mongoose";
import User from "@/lib/db/models/User";

export async function POST(request) {
  try {
    const payload = await request.json();
    const { type, data } = payload;

    if (type === "user.created") {
      await connectDB();

      const role = data.public_metadata?.role || "patient";
      const email = data.email_addresses?.[0]?.email_address || "";
      const name =
        [data.first_name, data.last_name].filter(Boolean).join(" ") || email;

      await User.findOneAndUpdate(
        { clerkId: data.id },
        { clerkId: data.id, role, name, email },
        { upsert: true, new: true }
      );
    }

    return Response.json({ ok: true });
  } catch (err) {
    console.error("Webhook error:", err);
    return Response.json({ error: "Webhook failed" }, { status: 500 });
  }
}
