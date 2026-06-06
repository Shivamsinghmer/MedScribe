"use client";
import { useEffect, useRef } from "react";

export default function LiveTranscript({ transcript, isRecording }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transcript]);

  return (
    <div className="bg-card rounded-xl border border-border p-4 flex flex-col shadow-sm" style={{ minHeight: "10rem", maxHeight: "16rem" }}>
      <div className="flex items-center justify-between mb-2 shrink-0">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Live Transcript
        </h3>
        {isRecording && (
          <span className="flex items-center gap-1.5 text-xs text-green-500 font-medium">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
            Recording
          </span>
        )}
      </div>
      <div className="flex-1 overflow-y-auto text-sm leading-relaxed text-foreground">
        {transcript ? (
          <p>
            {transcript}
            {isRecording && (
              <span className="inline-block w-0.5 h-4 bg-foreground ml-0.5 animate-cursor-blink align-text-bottom" />
            )}
          </p>
        ) : (
          <p className="text-muted-foreground italic text-sm">
            {isRecording
              ? "Listening…"
              : "Transcript will appear here once you start recording."}
          </p>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
