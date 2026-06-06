import mongoose from "mongoose";

const PrescriptionSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    visitId: { type: mongoose.Schema.Types.ObjectId, ref: "Visit" },
    imageUrl: { type: String, required: true },
    doctorName: String,
    extractedMeds: [
      {
        drug: String,
        dose: String,
        frequency: String,
        duration: String,
      },
    ],
    rawOcrText: { type: String, default: "" },
    uploadedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.models.Prescription ||
  mongoose.model("Prescription", PrescriptionSchema);
