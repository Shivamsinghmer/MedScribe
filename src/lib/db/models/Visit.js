import mongoose from "mongoose";

const PrescriptionItemSchema = new mongoose.Schema({
  drug: String,
  dose: String,
  frequency: String,
  duration: String,
  notes: String,
});

const VisitSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, unique: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    date: { type: Date, default: Date.now },
    status: { type: String, enum: ["live", "completed"], default: "live" },
    rawTranscript: { type: String, default: "" },
    soap: {
      subjective: {
        chiefComplaint: { type: String, default: "" },
        history: { type: String, default: "" },
      },
      objective: {
        vitals: { type: String, default: "" },
        examination: { type: String, default: "" },
      },
      assessment: { type: String, default: "" },
      plan: { type: String, default: "" },
    },
    prescriptions: [PrescriptionItemSchema],
  },
  { timestamps: true }
);

export default mongoose.models.Visit || mongoose.model("Visit", VisitSchema);
