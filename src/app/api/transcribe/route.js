import { getGroq } from "@/lib/groq";
import { createSession, getSession, setTranscript } from "@/lib/sessionStore";

// Map Groq-accepted extensions by MIME type prefix
function audioFilename(mimeType = "") {
  if (mimeType.includes("ogg"))  return "audio.ogg";
  if (mimeType.includes("mp4") || mimeType.includes("m4a")) return "audio.mp4";
  if (mimeType.includes("wav"))  return "audio.wav";
  return "audio.webm"; // default — covers audio/webm and audio/webm;codecs=opus
}

export async function POST(request) {
  try {
    const formData = await request.formData();
    const audioBlob = formData.get("audio");
    const sessionId  = formData.get("sessionId");

    if (!audioBlob || !sessionId) {
      return Response.json({ error: "Missing audio or sessionId" }, { status: 400 });
    }

    // Skip empty / too-small blobs (browser can emit 0-byte chunks)
    if (audioBlob.size < 1000) {
      return Response.json({ text: "" });
    }

    // Ensure session exists
    const existing = getSession(sessionId);
    if (!existing || existing.status !== "live") {
      createSession(sessionId);
    }

    const groq = getGroq();
    const mimeType = audioBlob.type || "audio/webm";
    const filename  = audioFilename(mimeType);

    const file = new File([audioBlob], filename, { type: mimeType });

    const transcription = await groq.audio.transcriptions.create({
      file,
      model: "whisper-large-v3",
      language: "hi",
      response_format: "text",
    });

    const text = (typeof transcription === "string" ? transcription : transcription.text ?? "").trim();

    // Each request now carries the FULL accumulated audio, so we SET (replace) rather than append
    if (text) {
      setTranscript(sessionId, text);
    }

    return Response.json({ text });
  } catch (err) {
    console.error("Transcribe error:", err);
    return Response.json({ error: "Transcription failed" }, { status: 500 });
  }
}
