"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import RecordButton from "@/components/scribe/RecordButton";
import LiveTranscript from "@/components/scribe/LiveTranscript";
import SOAPNote from "@/components/scribe/SOAPNote";
import PrescriptionCard from "@/components/scribe/PrescriptionCard";
import { Save, Copy, Check, Share2, X, Brain, Printer, ChevronDown, ChevronUp, CheckCircle2, LayoutDashboard } from "lucide-react";

/* ─── empty state ─────────────────────────────────────────────────── */
const emptySOAP = {
  soap: {
    subjective: { chiefComplaint: "", history: "" },
    objective:  { vitals: "", examination: "" },
    assessment: "",
    plan: "",
  },
  prescriptions: [],
};

/* ─── Share panel (unchanged) ─────────────────────────────────────── */
function SharePanel({ sessionId, onClose }) {
  const [copied, setCopied] = useState(false);
  const joinUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/session/${sessionId}`
      : `/session/${sessionId}`;

  const copy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-card rounded-t-2xl sm:rounded-2xl border border-border shadow-lg w-full sm:max-w-sm p-6 pb-8 sm:pb-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-lg">Share with Patient</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground p-1">
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Send the session link to your patient so they can follow along in real-time.
        </p>
        <div className="bg-background rounded-xl border border-border p-3 text-center mb-4 break-all">
          <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Session Link</p>
          <p className="text-xs font-mono text-foreground/70">{joinUrl}</p>
        </div>
        <div className="space-y-2">
          <button
            onClick={() => copy(joinUrl)}
            className="w-full flex items-center justify-center gap-2 py-3 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:opacity-90 transition-opacity"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? "Copied!" : "Copy Link"}
          </button>
          <button
            onClick={() => copy(sessionId)}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-secondary text-secondary-foreground rounded-xl text-sm font-medium hover:opacity-90 transition-opacity border border-border"
          >
            <Copy className="w-4 h-4" />
            Copy Session ID
          </button>
        </div>
        <p className="text-xs text-muted-foreground text-center mt-3">
          Patient can also paste the session ID in their app → Join
        </p>
      </div>
    </div>
  );
}

/* ─── Main component ──────────────────────────────────────────────── */
export default function DoctorSessionView({ sessionId, user }) {
  const router = useRouter();

  // Core data
  const [transcript, setTranscript]           = useState("");
  const [isRecording, setIsRecording]         = useState(false);
  const [soapData, setSOAPData]               = useState(emptySOAP);

  // UI state
  const [saving, setSaving]                   = useState(false);
  const [saved, setSaved]                     = useState(false);
  const [showShare, setShowShare]             = useState(false);
  const [elapsed, setElapsed]                 = useState(0);
  const [soapGeneratedAt, setSoapGeneratedAt] = useState(null);
  const [memoryActive, setMemoryActive]       = useState(false);
  const [showTranscript, setShowTranscript]   = useState(false);
  const [cleanedTranscript, setCleanedTranscript] = useState("");

  // Phase: 'idle' | 'recording' | 'generating' | 'review'
  const [phase, setPhase] = useState("idle");
  // Sub-step during 'generating': 'cleaning' | 'structuring'
  const [generatingStep, setGeneratingStep] = useState("cleaning");

  const elapsedRef = useRef(0);

  /* ── Timer ─────────────────────────────────────────────────────── */
  useEffect(() => {
    if (!isRecording) return;
    const start = Date.now() - elapsedRef.current * 1000;
    const interval = setInterval(() => {
      const next = Math.floor((Date.now() - start) / 1000);
      elapsedRef.current = next;
      setElapsed(next);
    }, 1000);
    return () => clearInterval(interval);
  }, [isRecording]);

  const formatTime = (s) => {
    const m   = Math.floor(s / 60).toString().padStart(2, "0");
    const sec = (s % 60).toString().padStart(2, "0");
    return `${m}:${sec}`;
  };

  /* ── RecordButton callbacks ─────────────────────────────────────── */
  const handleStart = () => {
    setIsRecording(true);
    setPhase("recording");
  };

  const handleStop = () => {
    setIsRecording(false);
    setGeneratingStep("cleaning");
    setPhase("generating");
  };

  const handleChunk = (text) => {
    setTranscript(text);
  };

  const handleGeneratingStep = (step) => {
    setGeneratingStep(step);
  };

  const handleStructured = (data, cleaned) => {
    if (data.soap || data.prescriptions) setSOAPData(data);
    if (cleaned) setCleanedTranscript(cleaned);
    setSoapGeneratedAt(Date.now());
    setMemoryActive(true);
    setPhase("review");
  };

  /* ── Save ───────────────────────────────────────────────────────── */
  const handleSave = async () => {
    setSaving(true);
    try {
      await fetch(`/api/session/${sessionId}/save`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          soap: soapData.soap,
          prescriptions: soapData.prescriptions,
          rawTranscript: transcript,
          cleanedTranscript: cleanedTranscript || transcript,
        }),
      });
      setSaved(true);
      // No auto-redirect — user chooses to print or go to dashboard
    } catch {
      alert("Failed to save session");
    } finally {
      setSaving(false);
    }
  };

  /* ── Print SOAP only ─────────────────────────────────────────────── */
  const printSOAP = () => {
    const soap = soapData.soap ?? {};
    const doctorName = user?.fullName ?? "";
    const dateStr = new Date().toLocaleDateString("en-IN", {
      day: "2-digit", month: "long", year: "numeric",
    });

    const esc = (str = "") =>
      String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>SOAP Note – ${dateStr}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: Georgia, "Times New Roman", serif;
      color: #111;
      max-width: 680px;
      margin: 48px auto;
      padding: 0 24px;
      font-size: 14px;
      line-height: 1.65;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #111;
      padding-bottom: 12px;
      margin-bottom: 28px;
    }
    .header h1 { font-size: 22px; letter-spacing: 0.02em; }
    .meta { font-size: 12px; color: #555; text-align: right; }
    .section { margin-bottom: 22px; }
    .section-title {
      font-size: 11px;
      font-family: Arial, sans-serif;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: #444;
      border-left: 3px solid #888;
      padding-left: 8px;
      margin-bottom: 10px;
    }
    .field { margin-bottom: 10px; }
    .field-label {
      font-size: 11px;
      font-family: Arial, sans-serif;
      color: #666;
      margin-bottom: 2px;
    }
    .field-value {
      white-space: pre-wrap;
      color: #111;
    }
    .field-value:empty::after { content: "—"; color: #aaa; }
    .empty { color: #aaa; font-style: italic; }
    @media print {
      body { margin: 0; padding: 24px; }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>SOAP Note</h1>
    <div class="meta">
      ${doctorName ? `<div>${esc(doctorName)}</div>` : ""}
      <div>${dateStr}</div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Subjective</div>
    <div class="field">
      <div class="field-label">Chief Complaint</div>
      <div class="field-value">${esc(soap?.subjective?.chiefComplaint) || '<span class="empty">—</span>'}</div>
    </div>
    <div class="field">
      <div class="field-label">History</div>
      <div class="field-value">${esc(soap?.subjective?.history) || '<span class="empty">—</span>'}</div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Objective</div>
    <div class="field">
      <div class="field-label">Vitals</div>
      <div class="field-value">${esc(soap?.objective?.vitals) || '<span class="empty">—</span>'}</div>
    </div>
    <div class="field">
      <div class="field-label">Examination</div>
      <div class="field-value">${esc(soap?.objective?.examination) || '<span class="empty">—</span>'}</div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Assessment</div>
    <div class="field-value">${esc(soap?.assessment) || '<span class="empty">—</span>'}</div>
  </div>

  <div class="section">
    <div class="section-title">Plan</div>
    <div class="field-value">${esc(soap?.plan) || '<span class="empty">—</span>'}</div>
  </div>
</body>
</html>`;

    const win = window.open("", "_blank", "width=800,height=900");
    if (!win) return;
    win.document.write(html);
    win.document.close();
    win.focus();
    // Small delay so styles render before print dialog opens
    setTimeout(() => { win.print(); }, 300);
  };

  const isReview     = phase === "review";
  const isGenerating = phase === "generating";

  /* ─────────────────────────────────────────────────────────────── */
  return (
    <div className="flex flex-col h-[100dvh]">
      {showShare && <SharePanel sessionId={sessionId} onClose={() => setShowShare(false)} />}

      {/* ── Top bar ─────────────────────────────────────────────── */}
      <div className="bg-card border-b border-border px-3 md:px-6 py-2.5 flex items-center justify-between gap-2 shrink-0">

        {/* Left: timer + share + memory */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="shrink-0">
            <p className="font-semibold text-xs leading-tight">Live Session</p>
            <p className="text-xs text-muted-foreground tabular-nums">{formatTime(elapsed)}</p>
          </div>

          <div className="w-px h-6 bg-border shrink-0" />

          <button
            onClick={() => setShowShare(true)}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground bg-secondary px-2.5 py-1.5 rounded-lg transition-colors border border-border shrink-0"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Share</span>
          </button>

          {/* Memory badge */}
          {(isReview || memoryActive) && (
            <div className={`hidden xs:flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border transition-colors shrink-0 ${
              memoryActive
                ? "bg-violet-500/15 border-violet-500/30 text-violet-400"
                : "bg-secondary border-border text-muted-foreground"
            }`}>
              <Brain className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {memoryActive ? "Memory saved" : "Memory learning"}
              </span>
            </div>
          )}
        </div>

        {/* Right: save (print moves to post-save overlay) */}
        <div className="flex items-center gap-2 shrink-0">
          {saved ? (
            <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-green-400 bg-green-500/10 border border-green-500/20">
              <Check className="w-4 h-4" />
              <span className="hidden xs:inline">Saved</span>
            </div>
          ) : (
            <button
              onClick={handleSave}
              disabled={saving || (!isReview && phase !== "recording")}
              className="flex items-center gap-1.5 px-3 md:px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-40 whitespace-nowrap"
            >
              <Save className="w-4 h-4" />
              <span className="hidden xs:inline">{saving ? "Saving…" : "End & Save"}</span>
              <span className="xs:hidden">Save</span>
            </button>
          )}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════ */}
      {/* RECORDING PHASE — mic + live transcript only               */}
      {/* ═══════════════════════════════════════════════════════════ */}
      {!isReview && (
        <div className="flex-1 overflow-auto flex flex-col p-3 md:p-6 gap-3 md:gap-4 max-w-xl w-full mx-auto">

          {/* Mic card */}
          <div className="flex-1 bg-card rounded-2xl border border-border flex flex-col items-center justify-center p-6 min-h-[220px] shadow-sm">
            <RecordButton
              sessionId={sessionId}
              onTranscriptUpdate={handleChunk}
              onStructured={handleStructured}
              onStart={handleStart}
              onStop={handleStop}
              onGeneratingStep={handleGeneratingStep}
            />

            {/* Generating: two-step progress indicator */}
            {isGenerating && (
              <div className="mt-6 flex flex-col items-center gap-4 w-full max-w-xs">
                {/* Step 1 — clean transcript */}
                <div className={`flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl transition-all ${
                  generatingStep === "cleaning"
                    ? "bg-primary/10 border border-primary/20"
                    : "opacity-40"
                }`}>
                  {generatingStep === "cleaning" ? (
                    <span className="flex gap-[3px] shrink-0">
                      {[0,1,2].map((i) => (
                        <span key={i} className="w-1 h-1 rounded-full bg-primary animate-bounce"
                          style={{ animationDelay: `${i * 120}ms` }} />
                      ))}
                    </span>
                  ) : (
                    <span className="w-3.5 h-3.5 text-green-500 shrink-0">✓</span>
                  )}
                  <span className="text-xs font-medium">Cleaning transcript</span>
                </div>

                {/* Step 2 — generate SOAP */}
                <div className={`flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl transition-all ${
                  generatingStep === "structuring"
                    ? "bg-primary/10 border border-primary/20"
                    : "opacity-30"
                }`}>
                  {generatingStep === "structuring" ? (
                    <span className="flex gap-[3px] shrink-0">
                      {[0,1,2].map((i) => (
                        <span key={i} className="w-1 h-1 rounded-full bg-primary animate-bounce"
                          style={{ animationDelay: `${i * 120}ms` }} />
                      ))}
                    </span>
                  ) : (
                    <span className="w-3.5 h-3.5 shrink-0 opacity-40">○</span>
                  )}
                  <span className="text-xs font-medium">Generating SOAP note</span>
                </div>
              </div>
            )}
          </div>

          {/* Live transcript */}
          <LiveTranscript transcript={transcript} isRecording={isRecording} />
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════ */}
      {/* REVIEW PHASE — SOAP + Prescription, editable + printable   */}
      {/* ═══════════════════════════════════════════════════════════ */}
      {isReview && (
        <div className="flex-1 overflow-auto p-3 md:p-6 pb-10 space-y-4 max-w-3xl w-full mx-auto">

          {/* Post-save overlay — slides up after End & Save */}
          {saved && (
            <div className="animate-slide-up fixed inset-x-0 bottom-0 z-50 p-4 sm:p-6">
              <div className="max-w-lg mx-auto bg-card border border-border rounded-2xl shadow-2xl shadow-black/40 p-5 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-green-500/15 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Session saved</p>
                    <p className="text-xs text-muted-foreground mt-0.5">What would you like to do next?</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={printSOAP}
                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity"
                  >
                    <Printer className="w-4 h-4" />
                    Print SOAP
                  </button>
                  <button
                    onClick={() => router.push("/dashboard")}
                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-secondary text-secondary-foreground border border-border rounded-xl text-sm font-medium hover:opacity-90 transition-opacity"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Dashboard
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Session-complete banner (before save) */}
          {!saved && (
            <div className="animate-slide-up flex items-center gap-2.5 bg-green-500/10 border border-green-500/25 rounded-xl px-4 py-3">
              <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-green-400">Session recorded</p>
                <p className="text-xs text-green-400/60 mt-0.5">Review and edit below, then click End &amp; Save.</p>
              </div>
            </div>
          )}

          {/* SOAP Note — slides in with slight delay */}
          <div className="animate-slide-up-1">
            <SOAPNote
              data={soapData}
              onChange={(updated) => setSOAPData(updated)}
              generatedAt={soapGeneratedAt}
            />
          </div>

          {/* Prescription — slides in after SOAP */}
          <div className="animate-slide-up-2">
            <PrescriptionCard
              prescriptions={soapData.prescriptions || []}
              onChange={(updated) =>
                setSOAPData((prev) => ({ ...prev, prescriptions: updated }))
              }
              doctorName={user?.fullName}
              date={new Date().toLocaleDateString("en-IN")}
            />
          </div>

          {/* Collapsible transcript — shows cleaned version */}
          <div className="animate-slide-up-3 bg-card rounded-xl border border-border shadow-sm overflow-hidden">
            <button
              className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent/40 transition-colors"
              onClick={() => setShowTranscript((v) => !v)}
            >
              <div className="flex items-center gap-2">
                <span>Conversation transcript</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-primary/10 text-primary/70 border border-primary/15 font-normal">
                  AI cleaned
                </span>
              </div>
              {showTranscript
                ? <ChevronUp className="w-4 h-4 shrink-0" />
                : <ChevronDown className="w-4 h-4 shrink-0" />
              }
            </button>
            {showTranscript && (
              <div className="border-t border-border p-4">
                <p className="text-sm leading-relaxed text-foreground/80 whitespace-pre-wrap">
                  {cleanedTranscript || transcript || <span className="italic text-muted-foreground">No transcript available.</span>}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
