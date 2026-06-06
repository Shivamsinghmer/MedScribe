/**
 * Hindsight — Agent Memory That Learns
 * https://hindsight.vectorize.io
 *
 * Provides persistent doctor-level memory across sessions:
 *  • recall()  → fetch doctor's past style/preferences before generating SOAP
 *  • retain()  → store patterns after each session so future notes improve
 *
 * Gracefully no-ops if HINDSIGHT_BASE_URL is not set or the service is down.
 */

import { HindsightClient } from "@vectorize-io/hindsight-client";

let _client = null;

function getClient() {
  const baseUrl = process.env.HINDSIGHT_BASE_URL;
  const apiKey  = process.env.HINDSIGHT_API_KEY;
  if (!baseUrl) return null;
  if (!_client) {
    _client = new HindsightClient({
      baseUrl,
      ...(apiKey ? { apiKey } : {}), // cloud requires Bearer token; local Docker needs none
    });
  }
  return _client;
}

/** Bank ID scoped to a single doctor */
export function doctorBank(userId) {
  return `medscribe-doctor-${userId}`;
}

/**
 * Recall a doctor's style preferences and past patterns.
 * Returns an array of memory strings, or [] if Hindsight is unavailable.
 */
export async function recallDoctorMemory(userId) {
  const client = getClient();
  if (!client) return [];

  try {
    const bank   = doctorBank(userId);
    const result = await client.recall(bank, "SOAP note writing style, prescription preferences, drug notation, follow-up intervals, language style", {
      budget: "mid",
      maxTokens: 800,
    });

    return (result?.results ?? []).map((r) => r.text).filter(Boolean);
  } catch (err) {
    console.warn("[Hindsight] recall failed (non-fatal):", err?.message ?? err);
    return [];
  }
}

/**
 * Retain patterns observed in this session for future personalization.
 * Fire-and-forget — we don't await this on the critical path.
 */
export function retainSessionPatterns(userId, { soap, prescriptions, transcript }) {
  const client = getClient();
  if (!client) return;

  const date   = new Date().toISOString().slice(0, 10);
  const drugs  = (prescriptions ?? []).map((p) => `${p.drug} ${p.dose} ${p.frequency}`).join("; ") || "none";
  const plan   = soap?.soap?.plan ?? "";
  const assess = soap?.soap?.assessment ?? "";
  const followUp = plan.match(/\d+[\s-]?\d*\s*days?/i)?.[0] ?? "not specified";

  // Natural language summary — Hindsight's LLM will extract structured facts
  const content = `
MedScribe session on ${date}.
Assessment: ${assess}
Plan: ${plan}
Prescriptions: ${drugs}
Follow-up mentioned: ${followUp}
Transcript language mix: ${detectLanguageMix(transcript)}
SOAP plan length: ${plan.split(" ").length} words (${plan.split(" ").length < 30 ? "concise" : "detailed"})
Drug style: ${detectDrugStyle(prescriptions)}
  `.trim();

  const bank = doctorBank(userId);

  client
    .retain(bank, content, {
      context: "doctor session pattern",
      documentId: `session-${date}-${Math.random().toString(36).slice(2, 7)}`,
      tags: [`doctor:${userId}`, "session"],
    })
    .catch((err) => {
      console.warn("[Hindsight] retain failed (non-fatal):", err?.message ?? err);
    });
}

// ── helpers ──────────────────────────────────────────────────────────────────

function detectLanguageMix(transcript = "") {
  const hindiWords = (transcript.match(/[^\x00-\x7F]/g) ?? []).length;
  const total      = transcript.split(/\s+/).length;
  if (hindiWords === 0) return "English only";
  const ratio = hindiWords / total;
  if (ratio > 0.5) return "Primarily Hindi/Hinglish";
  if (ratio > 0.15) return "Mixed Hindi-English (Hinglish)";
  return "Primarily English with Hindi phrases";
}

function detectDrugStyle(prescriptions = []) {
  if (!prescriptions.length) return "unknown";
  // heuristic: brand names are typically Title Case with no spaces
  const hasBrand = prescriptions.some((p) => /^[A-Z][a-z]+[A-Z]/.test(p.drug));
  return hasBrand ? "brand names preferred" : "generic names preferred";
}
