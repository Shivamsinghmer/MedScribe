import { connectDB } from "@/lib/db/mongoose";
import Visit from "@/lib/db/models/Visit";
import User from "@/lib/db/models/User";
import Prescription from "@/lib/db/models/Prescription";
import { auth } from "@clerk/nextjs/server";

export async function GET(_req, ctx) {
  try {
    const { patientId } = await ctx.params;
    const { userId } = await auth();
    if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const doctor = await User.findOne({ clerkId: userId });
    if (!doctor || doctor.role !== "doctor") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const patient = await User.findById(patientId).lean();
    if (!patient) return Response.json({ error: "Not found" }, { status: 404 });

    const visits = await Visit.find({ doctorId: doctor._id, patientId })
      .sort({ createdAt: -1 })
      .lean();

    const prescriptions = await Prescription.find({ patientId })
      .sort({ uploadedAt: -1 })
      .lean();

    return Response.json({ patient, visits, prescriptions });
  } catch (err) {
    console.error("Patient detail GET error:", err);
    return Response.json({ error: "Failed" }, { status: 500 });
  }
}
