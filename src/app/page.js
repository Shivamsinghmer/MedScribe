"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Mic, FileText, Stethoscope, Lock, Clock,
  CheckCircle2, Quote, Sparkles, ArrowRight,
} from "lucide-react";
import { Header } from "@/components/header";

/* ─── global keyframes for the conversation panel messages ─── */
if (typeof document !== "undefined" && !document.getElementById("medscribe-kf")) {
  const s = document.createElement("style");
  s.id = "medscribe-kf";
  s.textContent = `@keyframes msgIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }`;
  document.head.appendChild(s);
}

/* ─────────────────────────────────────────────────────── helpers ── */

function Reveal({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setOn(true); obs.disconnect(); } },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} className={className} style={{
      opacity: on ? 1 : 0,
      transform: on ? "none" : "translateY(22px)",
      transition: `opacity 0.65s ease ${delay}ms, transform 0.65s ease ${delay}ms`,
    }}>
      {children}
    </div>
  );
}

function Counter({ to, prefix = "", suffix = "" }) {
  const ref = useRef(null);
  const started = useRef(false);
  const [val, setVal] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || started.current) return;
      started.current = true;
      const end = parseFloat(to);
      const dur = 1800, step = 16;
      let v = 0;
      const t = setInterval(() => {
        v += end / (dur / step);
        if (v >= end) { v = end; clearInterval(t); }
        setVal(Math.round(v));
      }, step);
      obs.disconnect();
    }, { threshold: 0.3 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [to]);
  return <span ref={ref}>{prefix}{val.toLocaleString()}{suffix}</span>;
}

/* ─────────────────────────────────────── demo: conversation msgs ── */

const MSGS = [
  { who: "dr",      text: "Namaskar! Kya takleef hai aapko?" },
  { who: "patient", text: "Paanch din se dry cough hai — raat ko bahut zyada hoti hai." },
  { who: "dr",      text: "Fever? Saansi lene mein koi takleef?" },
  { who: "patient", text: "Nahi, fever nahi. Thodi nasal congestion hai, OTC syrup se koi farak nahi pada." },
  { who: "dr",      text: "BP 122/78, SpO₂ 98% — sab normal. Viral URTI lag raha hai. Prescription deta hoon." },
];

const PANEL_H = 621; // 16:9 of ~1100px container

function ConvoPanel() {
  return (
    <div className="flex flex-col" style={{ minHeight: 380, height: PANEL_H, background: "#111111" }}>

      {/* header */}
      <div className="px-5 py-3 flex items-center justify-between shrink-0"
        style={{ borderBottom: "1px solid #222" }}>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: "#8e8a83" }}>Live Transcript</span>
        </div>
        <span className="text-[10px]" style={{ color: "#8e8a83" }}>Hinglish → English</span>
      </div>

      {/* patient card */}
      <div className="mx-4 mt-3 mb-2 shrink-0 rounded-xl px-4 py-2.5 flex items-center justify-between"
        style={{ background: "#1a1a1a", border: "1px solid #252525" }}>
        <div>
          <p className="text-xs font-semibold" style={{ color: "#e8e3da" }}>Rahul Verma · 34 M</p>
          <p className="text-[11px] mt-0.5" style={{ color: "#8e8a83" }}>Dr. Shivam Singh · General Physician</p>
        </div>
        <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full"
          style={{ background: "rgba(34,197,94,0.12)", color: "#4ade80", border: "1px solid rgba(34,197,94,0.25)" }}>
          In progress
        </span>
      </div>

      {/* messages */}
      <div className="flex-1 overflow-hidden px-4 pt-1" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {MSGS.map(({ who, text }, i) => (
          <div key={i} style={{
            opacity: 0,
            animation: `msgIn 0.4s ease forwards`,
            animationDelay: `${i * 0.85 + 0.5}s`,
          }}>
            {who === "dr" ? (
              <div style={{ maxWidth: "84%" }}>
                <p className="text-[9px] font-bold uppercase tracking-widest mb-1 pl-1" style={{ color: "#555" }}>Dr. Shivam</p>
                <div className="rounded-2xl rounded-tl-sm px-3.5 py-2"
                  style={{ background: "#1a1a1a", border: "1px solid #252525" }}>
                  <p className="text-[12px] leading-snug" style={{ color: "#e8e3da" }}>{text}</p>
                </div>
              </div>
            ) : (
              <div style={{ maxWidth: "84%", marginLeft: "auto" }}>
                <p className="text-[9px] font-bold uppercase tracking-widest mb-1 pr-1 text-right" style={{ color: "#555" }}>Rahul · Patient</p>
                <div className="rounded-2xl rounded-tr-sm px-3.5 py-2"
                  style={{ background: "#e8e3da" }}>
                  <p className="text-[12px] leading-snug" style={{ color: "#111" }}>{text}</p>
                </div>
              </div>
            )}
          </div>
        ))}

        {/* AI divider */}
        <div style={{
          opacity: 0,
          animation: "msgIn 0.4s ease forwards",
          animationDelay: `${MSGS.length * 0.85 + 0.7}s`,
          display: "flex", alignItems: "center", gap: 8, paddingTop: 2,
        }}>
          <div style={{ flex: 1, height: 1, background: "#252525" }} />
          <span className="text-[10px] font-semibold rounded-full px-3 py-1 whitespace-nowrap"
            style={{ background: "rgba(34,197,94,0.1)", color: "#4ade80", border: "1px solid rgba(34,197,94,0.2)" }}>
            ✦ SOAP note generated · Prescription ready
          </span>
          <div style={{ flex: 1, height: 1, background: "#252525" }} />
        </div>
      </div>

      {/* footer */}
      <div className="shrink-0 px-5 py-2.5 flex items-center justify-between"
        style={{ borderTop: "1px solid #1e1e1e" }}>
        <span className="text-[10px]" style={{ color: "#444" }}>SES-2026-0602-014</span>
        <div className="flex items-center gap-3">
          <span className="text-[10px]" style={{ color: "#444" }}>3 min 42 sec</span>
          <span className="text-[10px] font-semibold" style={{ color: "#4ade80" }}>● Complete</span>
        </div>
      </div>

    </div>
  );
}

/* ──────────────────────────────────── demo: SOAP preview (no iframe) ── */

const SOAP_RX = [
  { name: "Cetirizine", dose: "10 mg",     freq: "1 tab · night",       dur: "5 days" },
  { name: "Ambroxol + Guaifenesin", dose: "30 / 100 mg", freq: "1 tab · twice daily", dur: "5 days" },
  { name: "Paracetamol", dose: "500 mg",   freq: "1 tab · SOS (if fever)", dur: "5 days" },
];

function SoapPreview() {
  return (
    <div className="h-full overflow-hidden flex flex-col" style={{ color: "#e8e3da" }}>
      {/* header */}
      <div className="px-5 py-3 flex items-center justify-between shrink-0"
        style={{ borderBottom: "1px solid #222" }}>
        <div className="flex items-center gap-2">
          <FileText className="w-3.5 h-3.5" style={{ color: "#8e8a83" }} />
          <span className="text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: "#8e8a83" }}>SOAP Note</span>
        </div>
        <span className="text-[10px]" style={{ color: "#8e8a83" }}>Ready · Auto-generated</span>
      </div>

      {/* meta */}
      <div className="px-5 py-2.5 shrink-0 flex items-center justify-between text-[10px]"
        style={{ background: "#1a1a1a", borderBottom: "1px solid #222", color: "#8e8a83" }}>
        <span>Rahul Verma · 34 M</span>
        <span>02 Jun 2026 · 11:24 AM</span>
      </div>

      {/* body */}
      <div className="flex-1 overflow-hidden px-5 py-4 space-y-3 text-[11px] leading-relaxed">

        <div>
          <p className="text-[9px] font-bold uppercase tracking-widest mb-0.5" style={{ color: "#4ade80" }}>S — Subjective</p>
          <p style={{ color: "#c8c3ba" }}>Dry cough × 5 days, worse at night. Denies fever, breathlessness. OTC syrup — no relief.</p>
        </div>

        <div>
          <p className="text-[9px] font-bold uppercase tracking-widest mb-0.5" style={{ color: "#4ade80" }}>O — Objective</p>
          <p style={{ color: "#c8c3ba" }}>BP 122/78 · HR 76 · SpO₂ 98% · Afebrile. Pharynx mildly congested. Chest clear.</p>
        </div>

        <div>
          <p className="text-[9px] font-bold uppercase tracking-widest mb-0.5" style={{ color: "#4ade80" }}>A — Assessment</p>
          <p style={{ color: "#c8c3ba" }}>Acute viral URTI with post-viral cough. Likely self-limiting.</p>
        </div>

        <div>
          <p className="text-[9px] font-bold uppercase tracking-widest mb-0.5" style={{ color: "#4ade80" }}>P — Plan</p>
          <p style={{ color: "#c8c3ba" }}>Steam inhalation 2–3×/day · warm fluids · symptomatic meds · follow up in 5–7 days.</p>
        </div>

        {/* Rx table */}
        <div className="pt-2" style={{ borderTop: "1px solid #252525" }}>
          <p className="text-[9px] font-bold uppercase tracking-widest mb-1.5" style={{ color: "#4ade80" }}>Rx</p>
          <table className="w-full text-[10px]">
            <thead>
              <tr style={{ color: "#8e8a83" }}>
                <th className="text-left font-semibold py-1">Medicine</th>
                <th className="text-left font-semibold py-1">Dose</th>
                <th className="text-left font-semibold py-1">Freq</th>
              </tr>
            </thead>
            <tbody>
              {SOAP_RX.map((r) => (
                <tr key={r.name} style={{ borderTop: "1px solid #1e1e1e" }}>
                  <td className="py-1.5" style={{ color: "#e8e3da" }}>{r.name}</td>
                  <td className="py-1.5" style={{ color: "#8e8a83" }}>{r.dose}</td>
                  <td className="py-1.5" style={{ color: "#8e8a83" }}>{r.freq}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* footer */}
      <div className="shrink-0 px-5 py-2.5 flex items-center justify-between"
        style={{ borderTop: "1px solid #1e1e1e" }}>
        <span className="text-[10px]" style={{ color: "#444" }}>Dr. Shivam Singh · MCI/12-345</span>
        <a href="/SOAP_mock.html" target="_blank" rel="noopener noreferrer"
          className="text-[10px] font-semibold hover:underline" style={{ color: "#4ade80" }}>
          View full note →
        </a>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════ */
export default function LandingPage() {
  return (
    <>
      <main className="min-h-screen bg-background">

        {/* ══════════ NAV (shadcn @efferd/header-2) ══════════ */}
        <Header />

        {/* ══════════ HERO ══════════ */}
        <section className="relative min-h-[100dvh] flex flex-col md:justify-center overflow-hidden"
          style={{ backgroundColor: "#0d0d0d" }}>

          {/* ── Video — fills entire screen ──────────────────────────── */}
          <video
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover object-center"
          >
            <source
              src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260418_115655_b4d9cd77-feed-43cd-a198-af78ebdf1f7a.mp4"
              type="video/mp4"
            />
          </video>

          {/* ── Overlays ─────────────────────────────────────────────── */}

          {/* Thin top bar — only enough to keep nav text readable */}
          <div aria-hidden className="absolute inset-x-0 top-0 h-20 pointer-events-none"
            style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.45) 0%, transparent 100%)" }}
          />

          {/* Bottom gradient — creates a readable surface for text on mobile.
              Starts at 45% of screen height so the top 55% stays raw video. */}
          <div aria-hidden className="absolute inset-x-0 bottom-0 pointer-events-none"
            style={{ height: "65%", background: "linear-gradient(to top, rgba(5,5,5,0.97) 0%, rgba(5,5,5,0.88) 30%, rgba(5,5,5,0.55) 55%, transparent 100%)" }}
          />

          {/* ── Spacer: pushes content to the bottom on mobile ───────── */}
          {/* On desktop this is hidden and md:justify-center takes over   */}
          <div className="flex-1 md:hidden" />

          {/* ── Content ──────────────────────────────────────────────── */}
          <div className="relative z-10 flex flex-col items-center text-center
                          w-full max-w-4xl mx-auto px-5 sm:px-8
                          pb-12 pt-6 md:py-28">

            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/[0.2] bg-black/[0.3] text-xs font-medium mb-6 md:mb-10 text-white/75 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              Made for India&apos;s doctors and patients
            </div>

            {/* Headline */}
            <h1
              className="text-[3.2rem] leading-[0.97] sm:text-7xl md:text-8xl lg:text-[7rem] tracking-tight mb-5 md:mb-8 text-white"
              style={{ fontFamily: "var(--font-display)", textShadow: "0 2px 24px rgba(0,0,0,0.6)" }}
            >
              Your visit,
              <br />
              <span className="text-white/45">remembered.</span>
            </h1>

            {/* Sub-headline */}
            <p className="text-[0.9rem] sm:text-lg md:text-xl text-white/65 max-w-[260px] sm:max-w-lg md:max-w-2xl mx-auto leading-relaxed mb-8 md:mb-12">
              Speak naturally — Hindi, English, or Hinglish.
              <span className="hidden sm:inline"> Walk away with clinical notes, a real prescription, and a record that lasts.</span>
            </p>

            {/* CTAs */}
            <div className="flex flex-col xs:flex-row items-stretch xs:items-center gap-3 w-full xs:w-auto justify-center">
              <Link
                href="/sign-up?role=doctor"
                className="group flex items-center justify-center gap-2 px-8 py-4 bg-white text-black rounded-2xl font-semibold text-sm hover:bg-white/90 transition-all shadow-2xl shadow-black/50 active:scale-[0.97]"
              >
                I&apos;m a Doctor
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                href="/sign-up?role=patient"
                className="flex items-center justify-center gap-2 px-8 py-4 bg-white/[0.1] text-white border border-white/[0.3] rounded-2xl font-semibold text-sm hover:bg-white/[0.18] transition-all backdrop-blur-sm active:scale-[0.97]"
              >
                I&apos;m a Patient
              </Link>
            </div>

            {/* Fine print */}
            <p className="mt-5 text-[11px] text-white/35 tracking-wide">
              Free to start · No card required · Works in any browser
            </p>
          </div>

          {/* Scroll cue — desktop only */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 hidden md:flex flex-col items-center gap-2 text-white/25 z-10">
            <div className="w-5 h-8 rounded-full border border-white/15 flex items-start justify-center pt-1.5">
              <div className="w-1 h-1.5 bg-white/35 rounded-full animate-bounce" />
            </div>
            <span className="text-[10px] uppercase tracking-[0.2em]">Scroll</span>
          </div>
        </section>

        {/* ══════════ DEMO MOCKUP ══════════ */}
        <section className="py-12 md:py-28 px-4 md:px-12"
          style={{ background: "#0d0d0d", borderBottom: "1px solid #1e1e1e" }}>
          <div className="max-w-6xl mx-auto">
            <Reveal className="text-center mb-8 md:mb-10">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground mb-3">See it in action</p>
              <h2 className="text-2xl sm:text-3xl md:text-5xl leading-tight tracking-tight"
                style={{ fontFamily: "var(--font-display)" }}>
                From conversation to clinical note — live.
              </h2>
            </Reveal>

            <Reveal delay={100}>
              {/* Browser chrome */}
              <div className="rounded-2xl overflow-hidden"
                style={{ border: "1px solid #252525", boxShadow: "0 12px 40px rgba(0,0,0,0.35)" }}>

                {/* Tab bar */}
                <div className="flex items-center gap-3 px-4 py-3" style={{ background: "#161616", borderBottom: "1px solid #222" }}>
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full" style={{ background: "#ff5f56" }} />
                    <div className="w-3 h-3 rounded-full" style={{ background: "#febc2e" }} />
                    <div className="w-3 h-3 rounded-full" style={{ background: "#28c840" }} />
                  </div>
                  <div className="flex-1 rounded-md px-3 py-1.5 text-center" style={{ background: "#111" }}>
                    <span className="text-[11px]" style={{ color: "#555" }}>
                      medscribe.app / session / SES-2026-0602-014
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "#4ade80" }}>Live</span>
                  </div>
                </div>

                {/* Panels */}
                <div className="grid grid-cols-1 md:grid-cols-2">
                  <ConvoPanel />

                  {/* SOAP preview — same content as public/SOAP_mock.html, rendered directly (no iframe) */}
                  <div className="hidden md:block"
                    style={{ height: PANEL_H, background: "#111111", borderLeft: "1px solid #1e1e1e" }}>
                    <SoapPreview />
                  </div>
                </div>

              </div>
            </Reveal>

            <p className="text-center text-[11px] text-muted-foreground/40 mt-4">
              Real output — generated from a 3-minute Hindi / Hinglish consultation
            </p>
          </div>
        </section>

        {/* ══════════ STATS ══════════ */}
        <section className="py-12 md:py-28 px-4 md:px-12">
          <div className="max-w-6xl mx-auto">
            <Reveal className="text-center mb-8 md:mb-14">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground mb-3">The problem we solve</p>
              <h2 className="text-2xl sm:text-3xl md:text-5xl tracking-tight leading-tight"
                style={{ fontFamily: "var(--font-display)" }}>
                India&apos;s doctors are drowning in paperwork.
              </h2>
            </Reveal>

            <div className="grid md:grid-cols-3 gap-px rounded-2xl overflow-hidden"
              style={{ background: "#1e1e1e" }}>
              {[
                { n: 1457, pre: "1 : ", suf: "",  label: "patients for every doctor in India",   sub: "Critical shortage driving burnout" },
                { n: 80,   pre: "≤ ",   suf: "+", label: "consultations per doctor, per day",    sub: "With minimal documentation support" },
                { n: 30,   pre: "",     suf: "%", label: "of work time lost to paperwork",        sub: "Notes that should take seconds" },
              ].map(({ n, pre, suf, label, sub }, i) => (
                <Reveal key={label} delay={i * 80}>
                  <div className="p-6 md:p-10 lg:p-14" style={{ background: "#141414" }}>
                    <p className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tighter mb-2 md:mb-3">
                      <Counter to={n} prefix={pre} suffix={suf} />
                    </p>
                    <p className="font-semibold text-sm mb-1">{label}</p>
                    <p className="text-xs text-muted-foreground">{sub}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════ HOW IT WORKS ══════════ */}
        <section id="how-it-works" className="py-12 md:py-28 px-4 md:px-12"
          style={{ background: "#0d0d0d", borderTop: "1px solid #1e1e1e", borderBottom: "1px solid #1e1e1e" }}>
          <div className="max-w-6xl mx-auto">
            <Reveal>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground mb-3">How it works</p>
              <h2 className="text-2xl sm:text-3xl md:text-5xl tracking-tight leading-tight mb-8 md:mb-14 max-w-xl"
                style={{ fontFamily: "var(--font-display)" }}>
                Three steps, no learning curve.
              </h2>
            </Reveal>

            <div className="grid md:grid-cols-3 gap-3 md:gap-5">
              {[
                { n: "01", icon: Mic,      title: "Start a session",        body: "Open MedScribe and share a code with your patient. They join on any phone — no app install." },
                { n: "02", icon: FileText, title: "Consult naturally",       body: "Speak in Hindi, English, or Hinglish. Every word is transcribed and understood in real time." },
                { n: "03", icon: CheckCircle2, title: "Walk away with a record", body: "SOAP note + prescription ready in seconds. Patient gets a plain-language summary." },
              ].map(({ n, icon: Icon, title, body }, i) => (
                <Reveal key={n} delay={i * 80}>
                  <div className="rounded-2xl p-5 md:p-9 h-full flex flex-col"
                    style={{ background: "#161616", border: "1px solid #222" }}>
                    <div className="flex items-center justify-between mb-5 md:mb-8">
                      <span className="text-xs font-bold tracking-widest text-muted-foreground/40">{n}</span>
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                        style={{ background: "rgba(232,227,218,0.06)" }}>
                        <Icon className="w-4 h-4 text-muted-foreground" />
                      </div>
                    </div>
                    <h3 className="text-lg md:text-xl mb-2 md:mb-3" style={{ fontFamily: "var(--font-display)" }}>{title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed flex-1">{body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════ WHY MEDSCRIBE ══════════ */}
        <section className="py-12 md:py-28 px-4 md:px-12">
          <div className="max-w-6xl mx-auto">
            <Reveal className="max-w-2xl mb-8 md:mb-14">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground mb-3">Why MedScribe</p>
              <h2 className="text-2xl sm:text-3xl md:text-5xl tracking-tight leading-tight"
                style={{ fontFamily: "var(--font-display)" }}>
                Everything you need. Nothing you don&apos;t.
              </h2>
            </Reveal>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
              {[
                { icon: Mic,         title: "Talk, don't type",       body: "Notes write themselves while you focus on your patient." },
                { icon: Stethoscope, title: "Full patient history",   body: "Every visit, prescription, and uploaded paper in one timeline." },
                { icon: Clock,       title: "Done in seconds",        body: "Prescription and summary ready before the patient stands up." },
                { icon: Lock,        title: "Private by design",      body: "Records stay between you and your patients. Never sold." },
              ].map(({ icon: Icon, title, body }, i) => (
                <Reveal key={title} delay={i * 60}>
                  <div className="rounded-2xl p-4 md:p-7 h-full transition-colors hover:border-[#333]"
                    style={{ background: "#161616", border: "1px solid #222" }}>
                    <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center mb-3 md:mb-5"
                      style={{ background: "rgba(232,227,218,0.07)" }}>
                      <Icon className="w-4 h-4 md:w-5 md:h-5 text-muted-foreground" />
                    </div>
                    <h3 className="font-semibold text-sm md:text-base mb-1.5 md:mb-2 tracking-tight">{title}</h3>
                    <p className="text-xs md:text-sm text-muted-foreground leading-relaxed">{body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════ TWO ROLES ══════════ */}
        <section className="py-12 md:py-28 px-4 md:px-12"
          style={{ background: "#0d0d0d", borderTop: "1px solid #1e1e1e", borderBottom: "1px solid #1e1e1e" }}>
          <div className="max-w-6xl mx-auto">
            <Reveal className="max-w-2xl mb-8 md:mb-14">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground mb-3">Built for both sides</p>
              <h2 className="text-2xl sm:text-3xl md:text-5xl tracking-tight leading-tight"
                style={{ fontFamily: "var(--font-display)" }}>
                One platform. Two experiences.
              </h2>
            </Reveal>

            <div className="grid md:grid-cols-2 gap-4 md:gap-6">
              {[
                {
                  tag: "For Doctors",
                  h: ["Less typing,", "more medicine."],
                  items: [
                    "Hands-free notes during the visit",
                    "Edit anything before saving",
                    "Print the prescription in one click",
                    "Every patient's full history on one screen",
                  ],
                  cta: "Start as a Doctor",
                  href: "/sign-up?role=doctor",
                  primary: true,
                },
                {
                  tag: "For Patients",
                  h: ["Your health,", "in your hands."],
                  items: [
                    "See what your doctor wrote — in plain language",
                    "Save and share prescriptions from any device",
                    "Track every visit, every doctor, all in one timeline",
                    "Never lose a paper prescription again",
                  ],
                  cta: "Start as a Patient",
                  href: "/sign-up?role=patient",
                  primary: false,
                },
              ].map(({ tag, h, items, cta, href, primary }, i) => (
                <Reveal key={tag} delay={i * 100}>
                  <div className="rounded-2xl p-6 md:p-10 flex flex-col h-full"
                    style={{ background: "#161616", border: "1px solid #222" }}>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground mb-4 md:mb-5">{tag}</p>
                    <h3 className="text-2xl sm:text-3xl md:text-4xl mb-5 md:mb-8 leading-[1.1]"
                      style={{ fontFamily: "var(--font-display)" }}>
                      {h[0]}<br />{h[1]}
                    </h3>
                    <ul className="space-y-2.5 md:space-y-3.5 mb-6 md:mb-10 flex-1">
                      {items.map((text) => (
                        <li key={text} className="flex items-start gap-3 text-sm">
                          <CheckCircle2 className="w-4 h-4 text-foreground shrink-0 mt-0.5" />
                          <span className="text-foreground/75">{text}</span>
                        </li>
                      ))}
                    </ul>
                    <Link href={href}
                      className="group inline-flex items-center gap-2 px-5 md:px-6 py-3 rounded-xl text-sm font-semibold transition-all self-start active:scale-[0.97]"
                      style={primary
                        ? { background: "#e8e3da", color: "#111" }
                        : { background: "transparent", color: "#e8e3da", border: "1px solid #333" }}>
                      {cta}
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════ TESTIMONIALS ══════════ */}
        <section className="py-12 md:py-28 px-4 md:px-12">
          <div className="max-w-6xl mx-auto">
            <Reveal className="max-w-xl mb-8 md:mb-14">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground mb-3">From the field</p>
              <h2 className="text-2xl sm:text-3xl md:text-5xl tracking-tight leading-tight"
                style={{ fontFamily: "var(--font-display)" }}>
                What doctors are saying.
              </h2>
            </Reveal>

            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3 md:gap-5">
              {[
                { q: "I used to spend an hour after OPD finishing notes. Now I leave the clinic on time. My patients get a clean summary in their language.", name: "Dr. Anita Sharma",  title: "General Physician · Lucknow" },
                { q: "It understands Hinglish perfectly. I just talk the way I always have, and the prescription is ready before the patient stands up.",       name: "Dr. Rohit Verma",   title: "Cardiologist · Mumbai"     },
                { q: "My patients love that they can finally read what I wrote. No more guessing at my handwriting, no more lost slips.",                        name: "Dr. Sneha Iyer",    title: "Pediatrician · Bengaluru"  },
              ].map(({ q, name, title }, i) => (
                <Reveal key={name} delay={i * 80}>
                  <div className="rounded-2xl p-5 md:p-8 flex flex-col h-full"
                    style={{ background: "#161616", border: "1px solid #222" }}>
                    <Quote className="w-5 h-5 md:w-6 md:h-6 text-muted-foreground/20 mb-4 md:mb-5 shrink-0" />
                    <p className="text-foreground/75 leading-relaxed flex-1 text-sm">{q}</p>
                    <div className="mt-4 md:mt-6 pt-4 md:pt-5" style={{ borderTop: "1px solid #222" }}>
                      <p className="font-semibold text-sm">{name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{title}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════ CTA ══════════ */}
        <section className="py-16 md:py-36 px-4 md:px-12 relative overflow-hidden"
          style={{ background: "#0d0d0d", borderTop: "1px solid #1e1e1e" }}>
          {/* radial glow behind the heading */}
          <div className="absolute inset-0 pointer-events-none" style={{
            background: "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(232,227,218,0.04) 0%, transparent 70%)",
          }} />
          <div className="max-w-4xl mx-auto text-center relative z-10">
            <Reveal>
              <h2 className="text-4xl sm:text-5xl md:text-7xl leading-[0.93] tracking-tight mb-5 md:mb-6"
                style={{ fontFamily: "var(--font-display)" }}>
                Start with your<br />next patient.
              </h2>
            </Reveal>
            <Reveal delay={80}>
              <p className="text-muted-foreground max-w-sm mx-auto mb-8 md:mb-10 leading-relaxed text-sm">
                Free to try, takes a minute to set up. No credit card, no install.
              </p>
            </Reveal>
            <Reveal delay={160}>
              <div className="flex flex-col xs:flex-row items-center gap-3 justify-center">
                <Link href="/sign-up?role=doctor"
                  className="group w-full xs:w-auto flex items-center justify-center gap-2 px-8 py-4 bg-foreground text-background rounded-xl font-semibold hover:opacity-90 transition-opacity shadow-lg active:scale-[0.97]"
                  style={{ boxShadow: "0 0 40px rgba(232,227,218,0.08)" }}>
                  Get started — it&apos;s free
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>
                <Link href="/sign-in"
                  className="w-full xs:w-auto flex items-center justify-center px-8 py-4 rounded-xl font-semibold transition-colors hover:border-[#444] active:scale-[0.97]"
                  style={{ background: "transparent", color: "#e8e3da", border: "1px solid #2c2c2c" }}>
                  I already have an account
                </Link>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ══════════ FOOTER ══════════ */}
        <footer className="border-t border-border px-6 md:px-12 py-10">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <span style={{ fontFamily: "var(--font-display)" }} className="text-xl text-foreground">MedScribe</span>
            <p className="text-xs text-muted-foreground">© 2026 MedScribe · Built with care for India&apos;s healthcare system</p>
            <div className="flex gap-6 text-sm text-muted-foreground">
              <Link href="/sign-in"           className="hover:text-foreground transition-colors">Sign in</Link>
              <Link href="/sign-up?role=doctor"   className="hover:text-foreground transition-colors">For Doctors</Link>
              <Link href="/sign-up?role=patient"  className="hover:text-foreground transition-colors">For Patients</Link>
            </div>
          </div>
        </footer>

      </main>
    </>
  );
}
