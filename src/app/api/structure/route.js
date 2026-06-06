import { auth } from "@clerk/nextjs/server";
import { getGroq } from "@/lib/groq";
import { buildPersonalizedPrompt } from "@/lib/prompts";
import { recallDoctorMemory, retainSessionPatterns } from "@/lib/hindsight";

export async function POST(request) {
  try {
    const { transcript, sessionId } = await request.json();

    if (!transcript?.trim()) {
      return Response.json({ error: "No transcript provided" }, { status: 400 });
    }

    // Get the authenticated user — only doctors get Hindsight personalisation
    const { userId, sessionClaims } = await auth();
    const isDoctor = sessionClaims?.metadata?.role === "doctor";

    // ── 1. Recall doctor's past preferences from Hindsight ──────────────────
    const memories = (userId && isDoctor) ? await recallDoctorMemory(userId) : [];

    if (memories.length) {
      console.log(`[Hindsight] Recalled ${memories.length} memories for doctor ${userId}`);
    }

    // ── 2. Build personalized prompt ─────────────────────────────────────────
    const systemPrompt = buildPersonalizedPrompt(memories);

    // ── 3. Generate SOAP note via Groq ────────────────────────────────────────
    const groq = getGroq();
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user",   content: `Transcript:\n${transcript}` },
      ],
      response_format: { type: "json_object" },
      max_tokens: 2048,
    });

    const raw        = completion.choices[0]?.message?.content || "{}";
    const structured = JSON.parse(raw);

    // ── 4. Retain session patterns for future personalization ─────────────────
    // Fire-and-forget — only for doctors; patients just get the plain summary
    if (userId && isDoctor) {
      retainSessionPatterns(userId, {
        soap:          structured,
        prescriptions: structured.prescriptions ?? [],
        transcript,
      });
    }

    return Response.json(structured);
  } catch (err) {
    console.error("Structure error:", err);
    return Response.json({ error: "Structuring failed" }, { status: 500 });
  }
}
