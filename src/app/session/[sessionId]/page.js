"use client";
import { use } from "react";
import { useUser } from "@clerk/nextjs";
import DoctorSessionView from "./DoctorSessionView";
import PatientSessionView from "./PatientSessionView";

export default function SessionPage({ params }) {
  const { sessionId } = use(params);
  const { user, isLoaded } = useUser();

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground text-sm">Loading...</p>
      </div>
    );
  }

  const role = user?.publicMetadata?.role;

  if (role === "doctor") {
    return <DoctorSessionView sessionId={sessionId} user={user} />;
  }

  return <PatientSessionView sessionId={sessionId} />;
}
