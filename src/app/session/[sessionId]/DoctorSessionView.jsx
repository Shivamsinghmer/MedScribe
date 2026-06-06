"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import RecordButton from "@/components/scribe/RecordButton";
import LiveTranscript from "@/components/scribe/LiveTranscript";
import SOAPNote from "@/components/scribe/SOAPNote";
import PrescriptionCard from "@/components/scribe/PrescriptionCard";
import { Save, Copy, Check, Share2, X, Brain } from "lucide-react";

const emptySOAP = {
  soap: {
    subjective: { chiefComplaint: "", history: "" },
    objective:  { vitals: "", examination: "" },
    assessment: "",
    plan: "",
  },
  prescriptions: [],
};

function SharePanel({ sessionId, onClose }) {
  const [copied, setCopied] = useState(false);
  const joinUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/session/${sessionId}`
      : `/session/${sessionId}`;

  const displayCode =
    sessionId.replace(/-/g, "").toUpperCase().match(/.{1,4}/g)?.slice(0, 4).join("-") ??
    sessionId;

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

export default function DoctorSessionView({ sessionId, user }) {
  const router = useRouter();
  const [transcript, setTranscript]       = useState("");
  const [isRecording, setIsRecording]     = useState(false);
  const [soapData, setSOAPData]           = useState(emptySOAP);
  const [saving, setSaving]               = useState(false);
  const [saved, setSaved]                 = useState(false);
  const [showShare, setShowShare]         = useState(false);
  const [elapsed, setElapsed]             = useState(0);
  const [soapGeneratedAt, setSoapGeneratedAt] = useState(null);
  const [memoryActive, setMemoryActive]   = useState(false);
  const elapsedRef = useRef(0);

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

  const handleChunk = (text) => {
    setTranscript(text);
    setIsRecording(true);
  };

  const handleStructured = (data) => {
    setIsRecording(false);
    if (data.soap || data.prescriptions) setSOAPData(data);
    setSoapGeneratedAt(Date.now());
    setMemoryActive(true);
  };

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
        }),
      });
      setSaved(true);
      setTimeout(() => router.push("/dashboard"), 1500);
    } catch {
      alert("Failed to save session");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col h-[100dvh]">
      {showShare && <SharePanel sessionId={sessionId} onClose={() => setShowShare(false)} />}

      {/* ── Top bar ─────────────────────────────────────────── */}
      <div className="bg-card border-b border-border px-3 md:px-6 py-2.5 flex items-center justify-between gap-2 shrink-0">

        {/* Left: timer + share */}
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

          {/* Memory badge — hidden on very small screens */}
          <div
            title={
              memoryActive
                ? "Hindsight retained this session"
                : "Hindsight memory active"
            }
            className={`hidden xs:flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border transition-colors shrink-0 ${
              memoryActive
                ? "bg-violet-500/15 border-violet-500/30 text-violet-400"
                : "bg-secondary border-border text-muted-foreground"
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {memoryActive ? "Memory saved" : "Memory learning"}
            </span>
          </div>
        </div>

        {/* Right: save button */}
        <button
          onClick={handleSave}
          disabled={saving || saved}
          className="flex items-center gap-1.5 px-3 md:px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 shrink-0 whitespace-nowrap"
        >
          <Save className="w-4 h-4" />
          <span className="hidden xs:inline">{saved ? "Saved!" : saving ? "Saving…" : "End & Save"}</span>
          <span className="xs:hidden">{saved ? "✓" : "Save"}</span>
        </button>
      </div>

      {/* ── Main content ────────────────────────────────────── */}
      <div className="flex-1 overflow-auto p-3 md:p-6 grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-6">
        {/* Left: Record + Transcript */}
        <div className="space-y-3 md:space-y-4">
          <div className="bg-card rounded-xl border border-border p-5 md:p-6 flex flex-col items-center shadow-sm">
            <RecordButton
              sessionId={sessionId}
              onTranscriptUpdate={handleChunk}
              onStructured={handleStructured}
              onStart={() => setIsRecording(true)}
              onStop={() => setIsRecording(false)}
            />
          </div>
          <LiveTranscript transcript={transcript} isRecording={isRecording} />
        </div>

        {/* Right: SOAP + Prescriptions */}
        <div className="space-y-3 md:space-y-4 pb-6">
          <SOAPNote
            data={soapData}
            onChange={(updated) => setSOAPData(updated)}
            generatedAt={soapGeneratedAt}
          />
          <PrescriptionCard
            prescriptions={soapData.prescriptions || []}
            onChange={(updated) =>
              setSOAPData((prev) => ({ ...prev, prescriptions: updated }))
            }
            doctorName={user?.fullName}
            date={new Date().toLocaleDateString("en-IN")}
          />
        </div>
      </div>
    </div>
  );
}
