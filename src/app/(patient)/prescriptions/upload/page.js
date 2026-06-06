"use client";
import { useRouter } from "next/navigation";
import PrescriptionUpload from "@/components/patient/PrescriptionUpload";
import { ArrowLeft } from "lucide-react";

export default function UploadPage() {
  const router = useRouter();

  return (
    <div className="max-w-xl mx-auto px-4 pb-8 space-y-4">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm pt-4"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <h1 className="text-2xl md:text-3xl">Upload Prescription</h1>
      <p className="text-muted-foreground text-sm">
        Take a photo or upload an image of your prescription. Our AI will extract the medicines for you.
      </p>

      <PrescriptionUpload onSaved={() => router.push("/prescriptions")} />
    </div>
  );
}
