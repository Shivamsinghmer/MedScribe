"use client";
import { use, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, Calendar, Pill, FileText, ChevronDown, ChevronUp,
  Phone, Mail, Droplets, AlertCircle, Stethoscope, Eye, Printer, X
} from "lucide-react";
import { formatDate } from "@/lib/utils";

function VisitDetail({ visit, onRejoin }) {
  return (
    <div className="border-t border-border p-4 space-y-4">
      <div className="grid md:grid-cols-2 gap-4 text-sm">
        {visit.soap?.subjective?.chiefComplaint && (
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Chief Complaint</p>
            <p>{visit.soap.subjective.chiefComplaint}</p>
          </div>
        )}
        {visit.soap?.subjective?.history && (
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">History</p>
            <p>{visit.soap.subjective.history}</p>
          </div>
        )}
        {visit.soap?.objective?.vitals && (
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Vitals</p>
            <p className="font-mono text-xs">{visit.soap.objective.vitals}</p>
          </div>
        )}
        {visit.soap?.objective?.examination && (
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Examination</p>
            <p>{visit.soap.objective.examination}</p>
          </div>
        )}
        {visit.soap?.assessment && (
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Assessment</p>
            <p>{visit.soap.assessment}</p>
          </div>
        )}
        {visit.soap?.plan && (
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Plan</p>
            <p>{visit.soap.plan}</p>
          </div>
        )}
      </div>

      {visit.prescriptions?.length > 0 && (
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Prescriptions</p>
          <div className="space-y-1.5">
            {visit.prescriptions.map((rx, i) => (
              <div key={i} className="flex items-center gap-2 text-sm bg-background rounded-lg px-3 py-2">
                <Pill className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                <span className="font-medium">{rx.drug}</span>
                <span className="text-muted-foreground text-xs">
                  {[rx.dose, rx.frequency, rx.duration].filter(Boolean).join(" · ")}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {visit.status === "live" && (
        <button
          onClick={onRejoin}
          className="text-xs text-primary underline"
        >
          Rejoin live session →
        </button>
      )}

      <button
        onClick={() => window.print()}
        className="flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors mt-2"
      >
        <Printer className="w-3.5 h-3.5" />
        Print SOAP note
      </button>
    </div>
  );
}

function VisitSummary({ visit, expanded, onToggle }) {
  return (
    <button
      className="w-full flex items-start justify-between p-4 text-left hover:bg-accent/40 transition-colors"
      onClick={onToggle}
    >
      <div className="flex items-start gap-3">
        <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
        <div>
          <p className="font-medium text-sm">{formatDate(visit.createdAt)}</p>
          {visit.soap?.subjective?.chiefComplaint && (
            <p className="text-sm text-muted-foreground mt-0.5">
              {visit.soap.subjective.chiefComplaint}
            </p>
          )}
          {visit.prescriptions?.length > 0 && (
            <div className="flex items-center gap-1 mt-1.5">
              <Pill className="w-3 h-3 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">
                {visit.prescriptions.length} medicine{visit.prescriptions.length !== 1 ? "s" : ""}
              </span>
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
          visit.status === "live"
            ? "bg-green-100 text-green-700"
            : "bg-secondary text-muted-foreground"
        }`}>
          {visit.status}
        </span>
        {expanded
          ? <ChevronUp className="w-4 h-4 text-muted-foreground" />
          : <ChevronDown className="w-4 h-4 text-muted-foreground" />
        }
      </div>
    </button>
  );
}

function DoctorVisitGroup({ doctorName, visits, expandedKey, onToggle, onRejoin }) {
  const [showMore, setShowMore] = useState(false);
  const [latest, ...rest] = visits;
  const moreCount = rest.length;

  return (
    <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
      <div className="px-4 py-2.5 bg-secondary/40 border-b border-border flex items-center gap-2">
        <Stethoscope className="w-3.5 h-3.5 text-muted-foreground" />
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          {doctorName}
        </p>
        <span className="text-xs text-muted-foreground ml-auto">
          {visits.length} visit{visits.length !== 1 ? "s" : ""}
        </span>
      </div>

      <VisitSummary
        visit={latest}
        expanded={expandedKey === latest._id}
        onToggle={() => onToggle(latest._id)}
      />
      {expandedKey === latest._id && (
        <VisitDetail visit={latest} onRejoin={() => onRejoin(latest.sessionId)} />
      )}

      {moreCount > 0 && (
        <>
          <button
            onClick={() => setShowMore((v) => !v)}
            className="w-full px-4 py-2.5 bg-secondary/20 border-t border-border text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/40 transition-colors flex items-center justify-center gap-1.5"
          >
            {showMore ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                Hide {moreCount} earlier visit{moreCount !== 1 ? "s" : ""}
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                Show {moreCount} more visit{moreCount !== 1 ? "s" : ""}
              </>
            )}
          </button>
          {showMore && (
            <div className="divide-y divide-border border-t border-border">
              {rest.map((v) => (
                <div key={v._id}>
                  <VisitSummary
                    visit={v}
                    expanded={expandedKey === v._id}
                    onToggle={() => onToggle(v._id)}
                  />
                  {expandedKey === v._id && (
                    <VisitDetail visit={v} onRejoin={() => onRejoin(v.sessionId)} />
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function PatientProfilePage({ params }) {
  const { patientId } = use(params);
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedVisit, setExpandedVisit] = useState(null);
  const [viewImage, setViewImage] = useState(null);

  useEffect(() => {
    fetch(`/api/patients/${patientId}`)
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, [patientId]);

  const doctorGroups = useMemo(() => {
    if (!data?.visits) return [];
    const groups = new Map();
    for (const v of data.visits) {
      const key = String(v.doctorId?._id || v.doctorId);
      if (!groups.has(key)) {
        groups.set(key, {
          doctorId: key,
          doctorName: v.doctorId?.name || "Doctor",
          visits: [],
        });
      }
      groups.get(key).visits.push(v);
    }
    return Array.from(groups.values()).map((g) => ({
      ...g,
      visits: g.visits.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    }));
  }, [data]);

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-64">
        <p className="text-muted-foreground text-sm">Loading patient profile…</p>
      </div>
    );
  }

  if (!data?.patient) {
    return (
      <div className="p-6 text-center">
        <p className="text-muted-foreground">Patient not found.</p>
        <button onClick={() => router.back()} className="mt-4 text-sm underline">
          Go back
        </button>
      </div>
    );
  }

  const { patient, visits = [], prescriptions = [] } = data;
  const allMeds = visits.flatMap((v) => v.prescriptions || []);

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-4 md:space-y-6">
      {/* Back */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Patients
      </button>

      {/* Patient header */}
      <div className="bg-card rounded-2xl border border-border p-4 md:p-6 shadow-sm">
        <div className="flex items-start gap-3 md:gap-4">
          <div className="w-12 h-12 md:w-16 md:h-16 rounded-2xl bg-secondary flex items-center justify-center text-xl md:text-2xl font-bold text-secondary-foreground shrink-0">
            {patient.name?.[0]?.toUpperCase() || "?"}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl md:text-2xl truncate">{patient.name}</h1>
            <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
              {patient.email && (
                <span className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" />
                  {patient.email}
                </span>
              )}
              {patient.phone && (
                <span className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" />
                  {patient.phone}
                </span>
              )}
              {patient.dateOfBirth && (
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {formatDate(patient.dateOfBirth)}
                </span>
              )}
              {patient.bloodGroup && (
                <span className="flex items-center gap-1.5">
                  <Droplets className="w-3.5 h-3.5" />
                  {patient.bloodGroup}
                </span>
              )}
            </div>
            {patient.allergies?.length > 0 && (
              <div className="flex items-center gap-2 mt-2">
                <AlertCircle className="w-3.5 h-3.5 text-destructive" />
                <span className="text-xs text-destructive font-medium">
                  Allergies: {patient.allergies.join(", ")}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-3 gap-2 md:gap-3 mt-4 pt-4 border-t border-border">
          {[
            { label: "Visits",         value: visits.length },
            { label: "Medicines",      value: allMeds.length },
            { label: "Prescriptions",  value: prescriptions.length },
          ].map(({ label, value }) => (
            <div key={label} className="text-center">
              <p className="text-xl md:text-2xl font-semibold">{value}</p>
              <p className="text-[10px] md:text-xs text-muted-foreground mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Visit history - grouped by doctor */}
      <div>
        <h2 className="text-xl mb-3">Visit History</h2>
        {visits.length === 0 ? (
          <div className="bg-card rounded-xl border border-border p-8 text-center text-muted-foreground text-sm">
            No visits recorded with this patient yet.
          </div>
        ) : (
          <div className="space-y-4">
            {doctorGroups.map((g) => (
              <DoctorVisitGroup
                key={g.doctorId}
                doctorName={g.doctorName}
                visits={g.visits}
                expandedKey={expandedVisit}
                onToggle={setExpandedVisit}
                onRejoin={(sessionId) => router.push(`/session/${sessionId}`)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Uploaded prescriptions */}
      {prescriptions.length > 0 && (
        <div>
          <h2 className="text-xl mb-3">Uploaded Prescriptions</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {prescriptions.map((rx) => (
              <div key={rx._id} className="bg-card rounded-xl border border-border p-4 shadow-sm flex gap-3">
                {rx.imageUrl ? (
                  <img src={rx.imageUrl} alt="rx" className="w-16 h-16 object-cover rounded-lg border border-border shrink-0" />
                ) : (
                  <div className="w-16 h-16 bg-secondary rounded-lg flex items-center justify-center shrink-0">
                    <FileText className="w-6 h-6 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{rx.doctorName || "Unknown Doctor"}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(rx.uploadedAt || rx.createdAt)}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {rx.extractedMeds?.length || 0} medicine{(rx.extractedMeds?.length || 0) !== 1 ? "s" : ""} extracted
                  </p>
                  {rx.imageUrl && (
                    <button
                      onClick={() => setViewImage(rx.imageUrl)}
                      className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors mt-2"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      View full image
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Image modal */}
      {viewImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setViewImage(null)}
        >
          <button
            className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"
            onClick={() => setViewImage(null)}
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={viewImage}
            alt="Prescription full view"
            className="max-w-full max-h-[90vh] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
