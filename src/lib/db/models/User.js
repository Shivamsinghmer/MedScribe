import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    clerkId: { type: String, required: true, unique: true },
    role: { type: String, enum: ["doctor", "patient"], required: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: String,
    specialization: String,
    registrationNumber: String,
    dateOfBirth: Date,
    bloodGroup: String,
    allergies: [String],
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model("User", UserSchema);
