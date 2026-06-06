import { connectDB } from "@/lib/db/mongoose";
import Visit from "@/lib/db/models/Visit";
import User from "@/lib/db/models/User";
import { auth } from "@clerk/nextjs/server";

export async function GET(request) {
  try {
    const { userId } = await auth();
    if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const email = (searchParams.get("email") || "").trim().toLowerCase();
    const name  = (searchParams.get("name")  || "").trim();
    const q     = (searchParams.get("q")     || "").trim();

    await connectDB();
    const doctor = await User.findOne({ clerkId: userId });
    if (!doctor || doctor.role !== "doctor") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    // Priority 1 — exact email match → unambiguously the same person
    if (email) {
      const patient = await User.findOne({ email, role: "patient" }).lean();
      if (patient) {
        const visits = await Visit.find({ doctorId: doctor._id, patientId: patient._id })
          .sort({ createdAt: -1 })
          .limit(10)
          .lean();
        return Response.json({ matchType: "email", patient, visits, matches: [] });
      }
      return Response.json({ matchType: "new_email", patient: null, visits: [], matches: [] });
    }

    // Priority 2 — name search (?q=) → return up to 5 partial matches for the
    // autocomplete dropdown. Starts-with matches first, then contains.
    if (q && q.length >= 2) {
      const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = new RegExp(escaped, "i");
      const all = await User.find({ role: "patient", name: re })
        .select("name email")
        .limit(25)
        .lean();
      // Sort: starts-with first, then alphabetical
      all.sort((a, b) => {
        const aStart = a.name?.toLowerCase().startsWith(q.toLowerCase()) ? 0 : 1;
        const bStart = b.name?.toLowerCase().startsWith(q.toLowerCase()) ? 0 : 1;
        if (aStart !== bStart) return aStart - bStart;
        return (a.name || "").localeCompare(b.name || "");
      });
      return Response.json({
        matchType: "search",
        patient: null,
        visits: [],
        matches: all.slice(0, 5),
      });
    }

    // Priority 3 — exact name match (no email) → could be a different person
    if (name && name.length >= 2) {
      const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const exact = await User.find({
        role: "patient",
        name: { $regex: new RegExp(`^${escaped}$`, "i") },
      })
        .limit(5)
        .lean();
      if (exact.length > 0) {
        return Response.json({
          matchType: "name_conflict",
          patient: null,
          visits: [],
          matches: exact,
        });
      }
      return Response.json({ matchType: "new_name", patient: null, visits: [], matches: [] });
    }

    return Response.json({ matchType: "none", patient: null, visits: [], matches: [] });
  } catch (err) {
    console.error("Patient match error:", err);
    return Response.json({ error: "Failed" }, { status: 500 });
  }
}
