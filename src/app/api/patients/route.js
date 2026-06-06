import { connectDB } from "@/lib/db/mongoose";
import Visit from "@/lib/db/models/Visit";
import User from "@/lib/db/models/User";
import { auth } from "@clerk/nextjs/server";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const doctor = await User.findOne({ clerkId: userId });
    if (!doctor || doctor.role !== "doctor") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    // Get all visits for this doctor, group by patient
    const visits = await Visit.find({ doctorId: doctor._id, patientId: { $ne: null } })
      .sort({ createdAt: -1 })
      .populate("patientId", "name email phone dateOfBirth bloodGroup allergies")
      .lean();

    // Deduplicate patients, attach last visit info + visit count
    const patientMap = new Map();
    for (const visit of visits) {
      if (!visit.patientId) continue;
      const pid = String(visit.patientId._id);
      if (!patientMap.has(pid)) {
        patientMap.set(pid, {
          ...visit.patientId,
          lastVisit: visit.createdAt,
          visitCount: 1,
          lastChiefComplaint: visit.soap?.subjective?.chiefComplaint || "",
        });
      } else {
        patientMap.get(pid).visitCount += 1;
      }
    }

    return Response.json({ patients: Array.from(patientMap.values()) });
  } catch (err) {
    console.error("Patients GET error:", err);
    return Response.json({ error: "Failed" }, { status: 500 });
  }
}
