"use client";
import { useState, useRef } from "react";
import { Mic, Square, Loader2 } from "lucide-react";
import Waveform from "./Waveform";

// Pick the best MIME type the browser supports
function getSupportedMimeType() {
  const types = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/ogg;codecs=opus",
    "audio/mp4",
  ];
  return types.find((t) => MediaRecorder.isTypeSupported(t)) ?? "";
}

export default function RecordButton({ sessionId, onTranscriptUpdate, onStructured, onStart, onStop, onGeneratingStep }) {
  const [status, setStatus] = useState("idle"); // idle | recording | processing
  const [stream, setStream] = useState(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const mimeTypeRef = useRef("");

  const startRecording = async () => {
    try {
      const ms = await navigator.mediaDevices.getUserMedia({ audio: true });
      setStream(ms);
      const mimeType = getSupportedMimeType();
      mimeTypeRef.current = mimeType;

      const recorderOpts = mimeType ? { mimeType } : {};
      const recorder = new MediaRecorder(ms, recorderOpts);
      chunksRef.current = [];

      recorder.ondataavailable = async (e) => {
        if (e.data.size === 0) return;
        chunksRef.current.push(e.data);

        // ─── KEY FIX ──────────────────────────────────────────────────
        // WebM stores container headers ONLY in the first chunk.
        // Sending individual chunks = headerless blobs → Groq 400.
        // Fix: always send the full accumulated Blob so Whisper gets a
        // complete, self-contained audio file every time.
        // ─────────────────────────────────────────────────────────────
        const fullBlob = new Blob(chunksRef.current, {
          type: mimeTypeRef.current || "audio/webm",
        });

        const formData = new FormData();
        formData.append("audio", fullBlob, "audio.webm");
        formData.append("sessionId", sessionId);

        try {
          const res  = await fetch("/api/transcribe", { method: "POST", body: formData });
          const data = await res.json();
          if (data.text) onTranscriptUpdate?.(data.text);
        } catch {
          // network hiccup — keep recording
        }
      };

      recorder.start(4000);
      mediaRecorderRef.current = recorder;
      setStatus("recording");
      onStart?.();
    } catch (err) {
      console.error("Mic access error:", err);
      alert("Could not access microphone. Please allow mic permissions.");
    }
  };

  const stopRecording = async () => {
    const recorder = mediaRecorderRef.current;
    if (!recorder) return;

    recorder.stop();
    if (stream) stream.getTracks().forEach((t) => t.stop());
    setStream(null);
    setStatus("processing");
    onStop?.();

    // Allow the final ondataavailable to fire and its fetch to complete
    await new Promise((r) => setTimeout(r, 1200));

    try {
      // ── Step 1: Fetch accumulated raw transcript ─────────────────────
      const res = await fetch(`/api/session/${sessionId}`);
      const { transcript: rawTranscript } = await res.json();

      if (rawTranscript?.trim()) {
        // ── Step 2: Clean / fix the transcript with AI ──────────────────
        onGeneratingStep?.("cleaning");
        let cleanedTranscript = rawTranscript;
        try {
          const cleanRes = await fetch("/api/clean-transcript", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ transcript: rawTranscript }),
          });
          const cleanData = await cleanRes.json();
          if (cleanData.cleanedTranscript) cleanedTranscript = cleanData.cleanedTranscript;
        } catch {
          // fallback: use raw if cleaning fails
        }

        // ── Step 3: Generate SOAP note from cleaned transcript ──────────
        onGeneratingStep?.("structuring");
        const structRes = await fetch("/api/structure", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ transcript: cleanedTranscript, sessionId }),
        });
        const structured = await structRes.json();
        onStructured?.(structured, cleanedTranscript);
      }
    } catch (err) {
      console.error("Structure error:", err);
    }

    setStatus("idle");
  };

  const handleClick = () => {
    if (status === "idle") startRecording();
    else if (status === "recording") stopRecording();
  };

  const isRecording  = status === "recording";
  const isProcessing = status === "processing";

  return (
    <div className="flex flex-col items-center gap-5 w-full">
      {/* Big mic / stop button */}
      <button
        onClick={handleClick}
        disabled={isProcessing}
        aria-label={isRecording ? "Stop recording" : "Start recording"}
        className={`relative w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg
          ${isRecording
            ? "bg-destructive text-white scale-105"
            : isProcessing
            ? "bg-muted text-muted-foreground"
            : "bg-primary text-primary-foreground hover:scale-105 active:scale-95"
          }`}
      >
        {isProcessing ? (
          <Loader2 className="w-8 h-8 animate-spin" />
        ) : isRecording ? (
          <Square className="w-7 h-7" fill="currentColor" />
        ) : (
          <Mic className="w-8 h-8" />
        )}

        {/* Pulse ring when recording */}
        {isRecording && (
          <>
            <span className="absolute inset-0 rounded-full animate-ping bg-destructive/25" />
            <span className="absolute -inset-2 rounded-full border-2 border-destructive/30 animate-pulse" />
          </>
        )}
      </button>

      {/* Waveform — always visible, idle when not recording */}
      <div className="w-full px-2">
        <Waveform
          stream={stream}
          isActive={isRecording}
          barColor={isRecording ? "bg-destructive" : "bg-foreground"}
        />
      </div>

      {/* Status text — only shown while idle or recording; generating state is owned by parent */}
      {!isProcessing && (
        <p className="text-sm text-muted-foreground font-medium text-center">
          {isRecording ? "Recording · tap to stop" : "Tap the mic to start the session"}
        </p>
      )}
    </div>
  );
}
