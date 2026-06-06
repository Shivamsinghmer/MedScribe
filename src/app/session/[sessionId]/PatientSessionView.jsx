"use client";
import { useEffect, useState, useRef } from "react";
import { Stethoscope, Wifi } from "lucide-react";

export default function PatientSessionView({ sessionId }) {
  const [transcript, setTranscript]     = useState("");
  const [status, setStatus]             = useState("live");
  const [summary, setSummary]           = useState("");
  const bottomRef                       = useRef(null);
  const summaryFetched                  = useRef(false);

  useEffect(() => {
    const poll = async () => {
      try {
        const res  = await fetch(`/api/session/${sessionId}`);
        const data = await res.json();
        setTranscript(data.transcript || "");
        setStatus(data.status || "live");

        if (data.status === "completed" && data.transcript && !summaryFetched.current) {
          summaryFetched.current = true;
          generateSummary(data.transcript);
        }
      } catch {
        // ignore network blips
      }
    };

    poll();
    const interval = setInterval(poll, 2000);
    return () => clearInterval(interval);
  }, [sessionId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transcript]);

  const generateSummary = async (text) => {
    try {
      const res  = await fetch("/api/structure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: text, sessionId }),
      });
      const data = await res.json();
      if (data.soap) {
        const s = data.soap;
        setSummary(
          [
            s.subjective?.chiefComplaint && `You came in for: ${s.subjective.chiefComplaint}`,
            s.assessment  && `Diagnosis: ${s.assessment}`,
            s.plan        && `Your doctor recommends: ${s.plan}`,
          ]
            .filter(Boolean)
            .join("\n\n")
        );
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-[100dvh] bg-background">
      <div className="max-w-xl mx-auto px-4 py-5 space-y-5">

        {/* Header card */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center shrink-0">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-semibold text-base">Live Consultation</h2>
            <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
              {status === "live" ? (
                <>
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block animate-pulse" />
                  Your doctor is documenting your visit
                </>
              ) : (
                <>
                  <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full inline-block" />
                  Consultation complete
                </>
              )}
            </p>
          </div>
        </div>

        {/* Summary (after session ends) */}
        {status === "completed" && summary ? (
          <div className="bg-card rounded-2xl border border-border p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">
                Visit Summary
              </h3>
            </div>
            {summary.split("\n\n").map((line, i) => (
              <p key={i} className="text-sm leading-relaxed">{line}</p>
            ))}
          </div>
        ) : status === "completed" && !summary ? (
          /* Generating summary state */
          <div className="bg-card rounded-2xl border border-border p-5 shadow-sm text-center space-y-2">
            <p className="text-sm text-muted-foreground">Generating your visit summary…</p>
            <div className="flex justify-center gap-1">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce"
                  style={{ animationDelay: `${i * 150}ms` }}
                />
              ))}
            </div>
          </div>
        ) : (
          /* Live transcript */
          <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Live Transcript
              </h3>
              {status === "live" && (
                <span className="flex items-center gap-1.5 text-xs text-green-500 font-medium">
                  <Wifi className="w-3.5 h-3.5" />
                  Live
                </span>
              )}
            </div>
            <div className="p-4 min-h-56 max-h-[60vh] overflow-y-auto">
              {transcript ? (
                <p className="text-sm leading-relaxed">
                  {transcript}
                  {status === "live" && (
                    <span className="inline-block w-0.5 h-4 bg-foreground ml-0.5 animate-pulse" />
                  )}
                </p>
              ) : (
                <p className="text-muted-foreground italic text-sm">
                  Waiting for the consultation to begin…
                </p>
              )}
              <div ref={bottomRef} />
            </div>
          </div>
        )}

        {/* Auto-refresh notice */}
        {status === "live" && (
          <p className="text-xs text-center text-muted-foreground pb-2">
            Updates automatically every 2 seconds
          </p>
        )}

      </div>
    </div>
  );
}
