"use client";
import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { Stethoscope } from "lucide-react";
import { Suspense } from "react";

function ReadyInner() {
  const router = useRouter();
  const params = useSearchParams();
  const hintRole = params.get("role"); // role hint passed from /api/auth/setup
  const { user, isLoaded } = useUser();
  const attempts = useRef(0);

  useEffect(() => {
    if (!isLoaded) return;

    const go = () => {
      // Prefer publicMetadata (server-authoritative), fall back to
      // unsafeMetadata (set client-side during sign-up), then hint from URL.
      const role =
        user?.publicMetadata?.role ||
        user?.unsafeMetadata?.role ||
        hintRole ||
        "patient";

      router.replace(role === "doctor" ? "/dashboard" : "/home");
    };

    // Clerk's useUser() fetches the live user object — publicMetadata should
    // already reflect the update made by /api/auth/setup. But if not (first
    // call sometimes races), retry with a short delay up to 5 times.
    const roleReady =
      user?.publicMetadata?.role || user?.unsafeMetadata?.role || hintRole;

    if (roleReady) {
      go();
    } else if (attempts.current < 5) {
      attempts.current += 1;
      const t = setTimeout(go, 600);
      return () => clearTimeout(t);
    } else {
      go(); // give up and navigate with the hint
    }
  }, [isLoaded, user, router, hintRole]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-background">
      <div className="w-12 h-12 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center animate-pulse">
        <Stethoscope className="w-6 h-6" />
      </div>
      <h2 className="text-xl">Setting up your account…</h2>
      <p className="text-sm text-muted-foreground">Just a moment.</p>
    </div>
  );
}

export default function AuthReadyPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-muted-foreground text-sm">Loading…</p>
        </div>
      }
    >
      <ReadyInner />
    </Suspense>
  );
}
