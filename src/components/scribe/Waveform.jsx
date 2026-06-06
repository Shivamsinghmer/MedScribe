"use client";
import { useEffect, useRef, useState } from "react";

const BARS = 48;

export default function Waveform({ stream, isActive, className = "", barColor = "bg-foreground" }) {
  const [levels, setLevels] = useState(() => new Array(BARS).fill(0));
  const rafRef    = useRef(null);
  const audioCtxRef = useRef(null);

  useEffect(() => {
    if (!isActive || !stream) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close().catch(() => {});
      }
      audioCtxRef.current = null;
      setLevels(new Array(BARS).fill(0));
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const audioCtx  = new AudioCtx();
    const source    = audioCtx.createMediaStreamSource(stream);
    const analyser  = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.7;
    source.connect(analyser);

    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    audioCtxRef.current = audioCtx;

    const tick = () => {
      analyser.getByteFrequencyData(dataArray);
      const next = new Array(BARS).fill(0);
      const bins = dataArray.length;
      const samplesPerBar = bins / BARS;
      for (let i = 0; i < BARS; i++) {
        let sum = 0;
        const start = Math.floor(i * samplesPerBar);
        const end   = Math.floor((i + 1) * samplesPerBar);
        for (let j = start; j < end; j++) sum += dataArray[j];
        const avg  = sum / Math.max(1, end - start) / 255;
        const center = BARS / 2;
        const dist   = Math.abs(i - center) / center;
        const weight = 1 - dist * 0.45;
        next[i] = Math.min(1, avg * weight * 1.6);
      }
      setLevels(next);
      rafRef.current = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      try { source.disconnect(); } catch {}
      try { analyser.disconnect(); } catch {}
      if (audioCtx.state !== "closed") audioCtx.close().catch(() => {});
    };
  }, [isActive, stream]);

  return (
    <div className={`flex items-center justify-center gap-[3px] h-16 w-full ${className}`}>
      {levels.map((level, i) => {
        if (isActive) {
          /* ── Live audio bars ─────────────────────────────── */
          const h = Math.max(8, level * 100);
          return (
            <div
              key={i}
              className={`${barColor} rounded-full transition-[height] duration-75 ease-out`}
              style={{
                width: 3,
                height: `${h}%`,
                opacity: 0.4 + level * 0.6,
              }}
            />
          );
        } else {
          /* ── Idle: CSS animated sine-wave across all bars ── */
          // Base height varies as a sine wave so bars aren't uniform
          const sineH = 22 + Math.sin(i * 0.42) * 14; // 8–36%
          // Stagger delay so the wave "flows" left to right
          const delay = `${(i / BARS) * 1.1}s`;
          return (
            <div
              key={i}
              className={`${barColor} rounded-full waveform-bar`}
              style={{
                width: 3,
                height: `${sineH}%`,
                opacity: 0.28,
                animationDelay: delay,
                animationDuration: "1.1s",
                transformOrigin: "center",
              }}
            />
          );
        }
      })}
    </div>
  );
}
