"use client";
import { useState, useRef } from "react";
import { Upload, Camera, Loader2 } from "lucide-react";
import ExtractedMeds from "./ExtractedMeds";
import { uploadToCloudinary } from "@/lib/cloudinary";

export default function PrescriptionUpload({ onSaved }) {
  const [status, setStatus] = useState("idle"); // idle | uploading | extracting | done | error
  const [errorMsg, setErrorMsg] = useState("");
  const [preview, setPreview] = useState(null);      // local data URL for display
  const [cloudinaryUrl, setCloudinaryUrl] = useState(""); // final stored URL
  const [extracted, setExtracted] = useState(null);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const processFile = async (file) => {
    if (!file) return;
    setErrorMsg("");

    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUrl = e.target.result;
      setPreview(dataUrl);
      setStatus("uploading");

      let imageUrl = "";

      // 1. Upload to Cloudinary (best-effort — don't block OCR if it fails)
      try {
        imageUrl = await uploadToCloudinary(dataUrl);
        setCloudinaryUrl(imageUrl);
      } catch (err) {
        console.warn("Cloudinary upload skipped:", err.message);
        // Fall back to storing base64 preview as the URL (not ideal but functional)
        imageUrl = dataUrl;
        setCloudinaryUrl(dataUrl);
      }

      // 2. Extract medicines via OCR
      setStatus("extracting");
      const base64 = dataUrl.split(",")[1];
      const mimeType = file.type || "image/jpeg";

      try {
        const res = await fetch("/api/ocr", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64: base64, mimeType }),
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        setExtracted(data);
        setStatus("done");
      } catch (err) {
        setErrorMsg("OCR failed: " + err.message);
        setStatus("error");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (meds) => {
    try {
      await fetch("/api/prescriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageUrl: cloudinaryUrl || preview || "",
          doctorName: extracted?.doctorName || "",
          extractedMeds: meds,
          rawOcrText: extracted?.rawText || "",
        }),
      });
      onSaved?.();
      // reset
      setStatus("idle");
      setPreview(null);
      setCloudinaryUrl("");
      setExtracted(null);
    } catch {
      alert("Failed to save prescription.");
    }
  };

  if (status === "done" && extracted) {
    return (
      <ExtractedMeds
        meds={extracted.medicines || []}
        doctorName={extracted.doctorName}
        imagePreview={cloudinaryUrl || preview}
        onSave={handleSave}
        onDiscard={() => {
          setStatus("idle");
          setPreview(null);
          setCloudinaryUrl("");
          setExtracted(null);
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      {(status === "uploading" || status === "extracting") ? (
        <div className="flex flex-col items-center justify-center py-12 gap-4">
          {preview && (
            <img
              src={preview}
              alt="prescription"
              className="max-h-48 rounded-lg object-contain opacity-60"
            />
          )}
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          <p className="text-muted-foreground text-sm">
            {status === "uploading" ? "Uploading image…" : "Extracting medicines…"}
          </p>
        </div>
      ) : (
        <>
          <div
            className="border-2 border-dashed border-border rounded-2xl p-12 flex flex-col items-center gap-4 cursor-pointer hover:border-foreground/40 transition-colors bg-card"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              processFile(e.dataTransfer.files?.[0]);
            }}
          >
            <div className="w-14 h-14 bg-secondary rounded-2xl flex items-center justify-center">
              <Upload className="w-6 h-6 text-muted-foreground" />
            </div>
            <div className="text-center">
              <p className="font-medium">Drop prescription image here</p>
              <p className="text-sm text-muted-foreground mt-1">
                PNG, JPG, WEBP up to 10 MB
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-primary text-primary-foreground rounded-xl font-medium hover:opacity-90 transition-opacity"
            >
              <Upload className="w-4 h-4" />
              Choose File
            </button>
            <button
              onClick={() => cameraInputRef.current?.click()}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-secondary text-secondary-foreground rounded-xl font-medium hover:opacity-90 transition-opacity border border-border"
            >
              <Camera className="w-4 h-4" />
              Use Camera
            </button>
          </div>

          {status === "error" && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-3 text-sm text-destructive">
              {errorMsg || "Something went wrong. Please try a clearer image."}
            </div>
          )}
        </>
      )}

      <input ref={fileInputRef} type="file" accept="image/*" className="hidden"
        onChange={(e) => processFile(e.target.files?.[0])} />
      <input ref={cameraInputRef} type="file" accept="image/*" capture="environment"
        className="hidden" onChange={(e) => processFile(e.target.files?.[0])} />
    </div>
  );
}
