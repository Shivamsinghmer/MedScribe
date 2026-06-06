import { getGroq } from "@/lib/groq";
import { OCR_PROMPT } from "@/lib/prompts";
import { connectDB } from "@/lib/db/mongoose";
import Prescription from "@/lib/db/models/Prescription";
import { auth } from "@clerk/nextjs/server";
import User from "@/lib/db/models/User";

export async function POST(request) {
  try {
    const { imageBase64, mimeType, save } = await request.json();

    if (!imageBase64 || !mimeType) {
      return Response.json({ error: "Missing image data" }, { status: 400 });
    }

    const groq = getGroq();

    const response = await groq.chat.completions.create({
      model: "meta-llama/llama-4-scout-17b-16e-instruct",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: { url: `data:${mimeType};base64,${imageBase64}` },
            },
            { type: "text", text: OCR_PROMPT },
          ],
        },
      ],
      max_tokens: 1024,
      response_format: { type: "json_object" },
    });

    const raw = response.choices[0]?.message?.content || "{}";
    const extracted = JSON.parse(raw);

    if (save) {
      const { userId } = await auth();
      if (userId) {
        await connectDB();
        const user = await User.findOne({ clerkId: userId });
        if (user) {
          await Prescription.create({
            patientId: user._id,
            imageUrl: save.imageUrl || "",
            doctorName: extracted.doctorName || "",
            extractedMeds: extracted.medicines || [],
            rawOcrText: extracted.rawText || "",
          });
        }
      }
    }

    return Response.json(extracted);
  } catch (err) {
    console.error("OCR error:", err);
    return Response.json({ error: "OCR failed" }, { status: 500 });
  }
}
