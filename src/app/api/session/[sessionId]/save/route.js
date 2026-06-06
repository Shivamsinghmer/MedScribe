import { connectDB } from "@/lib/db/mongoose";
import Visit from "@/lib/db/models/Visit";
import { setSessionStatus } from "@/lib/sessionStore";
import { auth } from "@clerk/nextjs/server";

export async function POST(request, ctx) {
  try {
    const { sessionId } = await ctx.params;
    const { soap, prescriptions, rawTranscript } = await request.json();

    await connectDB();

    await Visit.findOneAndUpdate(
      { sessionId },
      {
        soap,
        prescriptions,
        rawTranscript,
        status: "completed",
      },
      { new: true }
    );

    setSessionStatus(sessionId, "completed");

    return Response.json({ ok: true });
  } catch (err) {
    console.error("Save error:", err);
    return Response.json({ error: "Save failed" }, { status: 500 });
  }
}
