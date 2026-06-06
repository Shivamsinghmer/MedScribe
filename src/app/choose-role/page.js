"use client";
import Link from "next/link";
import { Stethoscope, User, ArrowRight, ArrowUpRight } from "lucide-react";

export default function ChooseRolePage() {
  return (
    <main className="min-h-screen flex flex-col" style={{ backgroundColor: "#0d0d0d", color: "#e8e3da" }}>

      {/* Top bar — back to home */}
      <nav className="px-6 md:px-12 py-5">
        <Link href="/" className="text-lg font-bold tracking-tight text-white" style={{ fontFamily: "var(--font-display)" }}>
          MedScribe
        </Link>
      </nav>

      {/* Centered content */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 md:px-6 py-8 md:py-12">
        <div className="w-full max-w-3xl text-center mb-8 md:mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/40 mb-3">Get started</p>
          <h1 className="text-3xl sm:text-4xl md:text-5xl leading-[1.05] tracking-tight mb-3 text-white" style={{ fontFamily: "var(--font-display)" }}>
            How will you use MedScribe?
          </h1>
          <p className="text-sm md:text-base text-white/55 max-w-md mx-auto leading-relaxed">
            Pick your role — we&apos;ll set up the right experience for you.
          </p>
        </div>

        <div className="w-full max-w-3xl grid sm:grid-cols-2 gap-3 md:gap-5">

          {/* Doctor card */}
          <Link
            href="/sign-up?role=doctor"
            className="group relative rounded-2xl p-5 md:p-8 flex flex-col text-left transition-all hover:-translate-y-1 active:scale-[0.98]"
            style={{ background: "#161616", border: "1px solid #252525" }}
          >
            <div className="flex items-center justify-between mb-5 md:mb-8">
              <div className="w-11 h-11 md:w-12 md:h-12 rounded-xl flex items-center justify-center"
                style={{ background: "rgba(232,227,218,0.08)" }}>
                <Stethoscope className="w-5 h-5 text-white" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-white/30">For Doctors</span>
            </div>

            <h2 className="text-xl sm:text-2xl md:text-3xl mb-2 md:mb-3 leading-[1.1] text-white" style={{ fontFamily: "var(--font-display)" }}>
              I&apos;m a doctor.
            </h2>
            <p className="text-sm text-white/55 leading-relaxed mb-5 md:mb-8 flex-1">
              Run sessions, generate notes and prescriptions in real time, and keep a clean record of every patient visit.
            </p>

            <ul className="space-y-2 md:space-y-2.5 mb-5 md:mb-8 text-sm text-white/70">
              <li className="flex items-center gap-2.5">
                <span className="w-1 h-1 rounded-full bg-white/50 shrink-0" />
                Hands-free notes during the visit
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-1 h-1 rounded-full bg-white/50 shrink-0" />
                One-click prescriptions
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-1 h-1 rounded-full bg-white/50 shrink-0" />
                Full patient history at a glance
              </li>
            </ul>

            <span className="inline-flex items-center gap-2 text-sm font-semibold text-white">
              Continue as a doctor
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </span>
          </Link>

          {/* Patient card */}
          <Link
            href="/sign-up?role=patient"
            className="group relative rounded-2xl p-5 md:p-8 flex flex-col text-left transition-all hover:-translate-y-1 active:scale-[0.98]"
            style={{ background: "#161616", border: "1px solid #252525" }}
          >
            <div className="flex items-center justify-between mb-5 md:mb-8">
              <div className="w-11 h-11 md:w-12 md:h-12 rounded-xl flex items-center justify-center"
                style={{ background: "rgba(232,227,218,0.08)" }}>
                <User className="w-5 h-5 text-white" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-white/30">For Patients</span>
            </div>

            <h2 className="text-xl sm:text-2xl md:text-3xl mb-2 md:mb-3 leading-[1.1] text-white" style={{ fontFamily: "var(--font-display)" }}>
              I&apos;m a patient.
            </h2>
            <p className="text-sm text-white/55 leading-relaxed mb-5 md:mb-8 flex-1">
              Join your doctor&apos;s session from any phone, see what they wrote in plain language, and keep every prescription in one place.
            </p>

            <ul className="space-y-2 md:space-y-2.5 mb-5 md:mb-8 text-sm text-white/70">
              <li className="flex items-center gap-2.5">
                <span className="w-1 h-1 rounded-full bg-white/50 shrink-0" />
                Read your visit summary
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-1 h-1 rounded-full bg-white/50 shrink-0" />
                Save and share prescriptions
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-1 h-1 rounded-full bg-white/50 shrink-0" />
                All your visits in one timeline
              </li>
            </ul>

            <span className="inline-flex items-center gap-2 text-sm font-semibold text-white">
              Continue as a patient
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </span>
          </Link>
        </div>

        {/* Sign-in link for existing users */}
        <p className="mt-10 text-sm text-white/45">
          Already have an account?{" "}
          <Link href="/sign-in" className="text-white font-semibold underline underline-offset-4 hover:text-white/80 transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
