"use client";
import { SignUp } from "@clerk/nextjs";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Stethoscope, User } from "lucide-react";

function SignUpInner() {
  const params = useSearchParams();
  const role = params.get("role") || "patient";
  const isDoctor = role === "doctor";

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-6 px-4">
      {/* Role badge */}
      <div className="flex items-center gap-2.5 px-5 py-2.5 bg-card border border-border rounded-xl shadow-sm">
        {isDoctor ? (
          <Stethoscope className="w-4 h-4 text-muted-foreground" />
        ) : (
          <User className="w-4 h-4 text-muted-foreground" />
        )}
        <span className="text-sm font-medium">
          Signing up as a{" "}
          <span className="text-foreground font-semibold capitalize">{role}</span>
        </span>
      </div>

      <SignUp
        unsafeMetadata={{ role }}
        forceRedirectUrl="/api/auth/setup"
      />
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-muted-foreground text-sm">Loading...</p>
        </div>
      }
    >
      <SignUpInner />
    </Suspense>
  );
}
