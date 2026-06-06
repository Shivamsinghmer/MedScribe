import { connectDB } from "@/lib/db/mongoose";
import Visit from "@/lib/db/models/Visit";
import User from "@/lib/db/models/User";
import { auth } from "@clerk/nextjs/server";
import { v4 as uuidv4 } from "uuid";
import { createSession } from "@/lib/sessionStore";

/**
 * Placeholder identity for patients that don't have a real Clerk
 * account (created on the fly by a doctor during a session). Both the
 * email and clerkId get a unique walkin- prefix so they satisfy the
 * User schema's required+unique fields without colliding with real
 * Clerk users.
 */
function walkinIdentity() {
  const id = uuidv4().slice(0, 8);
  return {
    clerkId: `walkin-${id}`,
    email:   `walkin-${id}@medscribe.placeholder`,
  };
}

export async function GET(request) {
  try {
    const { userId } = await auth();
    if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const user = await User.findOne({ clerkId: userId });
    if (!user) return Response.json({ visits: [] });

    const url = new URL(request.url);
    const patientId = url.searchParams.get("patientId");

    let query = user.role === "doctor" ? { doctorId: user._id } : { patientId: user._id };
    if (patientId && user.role === "doctor") query.patientId = patientId;

    const visits = await Visit.find(query)
      .sort({ createdAt: -1 })
      .populate(user.role === "doctor" ? "patientId" : "doctorId", "name email specialization")
      .lean();

    return Response.json({ visits });
  } catch (err) {
    console.error("Visits GET error:", err);
    return Response.json({ error: "Failed", detail: err?.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { userId } = await auth();
    if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const user = await User.findOne({ clerkId: userId });
    if (!user || user.role !== "doctor") {
      return Response.json({ error: "Only doctors can start sessions" }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const {
      patientEmail,
      patientName,
      patientId: providedPatientId,
    } = body;
    let patientId = providedPatientId || null;

    const cleanName  = (patientName  || "").trim();
    const cleanEmail = (patientEmail || "").trim().toLowerCase();

    if (!cleanName) {
      return Response.json({ error: "Patient name is required" }, { status: 400 });
    }

    if (patientId) {
      // Caller already picked an existing patient — use as-is.
    } else if (cleanEmail) {
      // Email provided → that email IS the identity. Reuse if exists, else create.
      const existing = await User.findOne({ email: cleanEmail, role: "patient" });
      if (existing) {
        patientId = existing._id;
      } else {
        // No Clerk account yet — mint a walkin clerkId so the User schema
        // is satisfied. When the patient later signs up with this email,
        // they can be linked to the real Clerk user.
        const { clerkId } = walkinIdentity();
        const created = await User.create({
          role: "patient",
          clerkId,
          name: cleanName,
          email: cleanEmail,
        });
        patientId = created._id;
      }
    } else {
      // No email → always create a new walk-in record. The placeholder
      // clerkId+email guarantee uniqueness even if two patients share a
      // name.
      const { clerkId, email } = walkinIdentity();
      const created = await User.create({
        role: "patient",
        clerkId,
        name: cleanName,
        email,
      });
      patientId = created._id;
    }

    const sessionId = uuidv4();
    const visit = await Visit.create({
      sessionId,
      doctorId: user._id,
      patientId,
      status: "live",
    });

    createSession(sessionId);

    return Response.json({ sessionId, visitId: visit._id });
  } catch (err) {
    console.error("Visits POST error:", err);
    return Response.json({ error: "Failed", detail: err?.message }, { status: 500 });
  }
}
