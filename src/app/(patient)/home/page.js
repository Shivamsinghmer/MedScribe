"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import VisitTimeline from "@/components/patient/VisitTimeline";
import { Upload, Stethoscope, Pill, Calendar } from "lucide-react";

export default function PatientHome() {
  const router = useRouter();
  const { user, isLoaded } = useUser();
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);

  // Client-side role guard
  useEffect(() => {
    if (!isLoaded) return;
    const role = user?.publicMetadata?.role || user?.unsafeMetadata?.role;
    if (role && role !== "patient") router.replace("/dashboard");
  }, [isLoaded, user, router]);
  const [sessionCode, setSessionCode] = useState("");
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    fetch("/api/visits")
      .then((r) => r.json())
      .then(({ visits }) => setVisits(visits || []))
      .finally(() => setLoading(false));
  }, []);

  const joinSession = () => {
    const raw = sessionCode.trim();
    if (!raw) return;
    // Accept full URL (paste from "Copy Link") or raw UUID
    const uuidMatch = raw.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
    const id = uuidMatch ? uuidMatch[0] : raw;
    router.push(`/session/${id}`);
  };

  const totalMeds = visits.reduce((acc, v) => acc + (v.prescriptions?.length || 0), 0);

  return (
    <div className="max-w-2xl mx-auto px-4 pb-6 space-y-5">
      {/* Header */}
      <div className="pt-4">
        <h1 className="text-2xl md:text-3xl">
          Hello, {user?.fullName?.split(" ")[0] || "there"}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Your health, at a glance.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 md:gap-3">
        {[
          { icon: Stethoscope, label: "Visits",    value: visits.length },
          { icon: Pill,        label: "Medicines", value: totalMeds },
          { icon: Calendar,    label: "Doctors",   value: new Set(visits.map((v) => String(v.doctorId?._id))).size },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="bg-card rounded-xl border border-border p-3 shadow-sm text-center">
            <Icon className="w-4 h-4 mx-auto text-muted-foreground mb-1" />
            <p className="text-xl md:text-2xl font-semibold">{value}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {/* Join session */}
      <div className="bg-card rounded-xl border border-border p-4 shadow-sm">
        <h3 className="font-semibold text-sm mb-1">Join a Live Consultation</h3>
        <p className="text-xs text-muted-foreground mb-3">Doctor will share a code or link</p>
        <div className="flex gap-2">
          <input
            className="flex-1 bg-background border border-input rounded-xl px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder="Paste session link or enter code…"
            value={sessionCode}
            onChange={(e) => setSessionCode(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && joinSession()}
          />
          <button
            onClick={joinSession}
            disabled={!sessionCode.trim()}
            className="px-5 py-3 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-40 active:scale-[0.97] shrink-0"
          >
            Join
          </button>
        </div>
      </div>

      {/* Upload CTA */}
      <button
        onClick={() => router.push("/prescriptions/upload")}
        className="w-full flex items-center justify-center gap-2 py-3.5 bg-secondary text-secondary-foreground rounded-xl font-medium hover:opacity-90 transition-opacity border border-border active:scale-[0.97]"
      >
        <Upload className="w-4 h-4" />
        Upload Prescription Photo
      </button>

      {/* Visit timeline */}
      <div>
        <h2 className="text-xl mb-4">Visit History</h2>
        {loading ? (
          <p className="text-muted-foreground text-sm text-center py-8">Loading...</p>
        ) : (
          <VisitTimeline visits={visits} />
        )}
      </div>
    </div>
  );
}
