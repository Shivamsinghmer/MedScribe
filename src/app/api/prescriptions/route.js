import { connectDB } from "@/lib/db/mongoose";
import Prescription from "@/lib/db/models/Prescription";
import Visit from "@/lib/db/models/Visit";
import User from "@/lib/db/models/User";
import { auth } from "@clerk/nextjs/server";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const user = await User.findOne({ clerkId: userId });
    if (!user) return Response.json({ prescriptions: [] });

    const prescriptions = await Prescription.find({ patientId: user._id })
      .sort({ uploadedAt: -1 })
      .lean();

    const visitIds = prescriptions.filter(rx => rx.visitId).map(rx => rx.visitId);
    const visits = visitIds.length > 0
      ? await Visit.find({ _id: { $in: visitIds } }).lean()
      : [];
    const visitMap = new Map(visits.map(v => [String(v._id), v]));

    const enriched = prescriptions.map(rx => ({
      ...rx,
      visit: rx.visitId ? visitMap.get(String(rx.visitId)) || null : null,
    }));

    return Response.json({ prescriptions: enriched });
  } catch (err) {
    return Response.json({ error: "Failed" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { userId } = await auth();
    if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const user = await User.findOne({ clerkId: userId });
    if (!user) return Response.json({ error: "User not found" }, { status: 404 });

    const body = await request.json();
    const prescription = await Prescription.create({
      patientId: user._id,
      ...body,
    });

    return Response.json({ prescription });
  } catch (err) {
    return Response.json({ error: "Failed" }, { status: 500 });
  }
}
