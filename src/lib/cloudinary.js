// Client-side Cloudinary unsigned upload
export async function uploadToCloudinary(base64DataUrl) {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  if (!cloudName) throw new Error("NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME not set");

  // Extract mime type and base64 data
  const [header, data] = base64DataUrl.split(",");
  const mimeType = header.match(/:(.*?);/)?.[1] || "image/jpeg";

  const formData = new FormData();
  formData.append("file", base64DataUrl);
  formData.append("upload_preset", "medscribe_prescriptions"); // create this unsigned preset in Cloudinary dashboard
  formData.append("folder", "medscribe/prescriptions");

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    { method: "POST", body: formData }
  );

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || "Cloudinary upload failed");
  }

  const data2 = await res.json();
  return data2.secure_url;
}
