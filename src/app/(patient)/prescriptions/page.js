"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pill, FileImage, Eye, Printer, X, FileText } from "lucide-react";
import { formatDate } from "@/lib/utils";

function SoapPanel({ visit }) {
  if (!visit?.soap) return null;
  const s = visit.soap;
  return (
    <div className="space-y-4 text-sm">
      {s.subjective?.chiefComplaint && (
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-green-400 mb-1">S — Subjective</p>
          <p className="text-foreground/80 leading-relaxed">{s.subjective.chiefComplaint}</p>
          {s.subjective.history && (
            <p className="text-foreground/60 mt-1 leading-relaxed">{s.subjective.history}</p>
          )}
        </div>
      )}
      {(s.objective?.vitals || s.objective?.examination) && (
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-green-400 mb-1">O — Objective</p>
          {s.objective.vitals && <p className="text-foreground/80">{s.objective.vitals}</p>}
          {s.objective.examination && <p className="text-foreground/60 mt-1">{s.objective.examination}</p>}
        </div>
      )}
      {s.assessment && (
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-green-400 mb-1">A — Assessment</p>
          <p className="text-foreground/80 leading-relaxed">{s.assessment}</p>
        </div>
      )}
      {s.plan && (
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-green-400 mb-1">P — Plan</p>
          <p className="text-foreground/80 leading-relaxed">{s.plan}</p>
        </div>
      )}
      {visit.prescriptions?.length > 0 && (
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-green-400 mb-2">Rx</p>
          <div className="space-y-1.5">
            {visit.prescriptions.map((rx, i) => (
              <div key={i} className="flex items-center gap-2 text-sm bg-secondary/30 rounded-lg px-3 py-2">
                <Pill className="w-3 h-3 text-muted-foreground shrink-0" />
                <span className="font-medium">{rx.drug}</span>
                <span className="text-muted-foreground text-xs">
                  {[rx.dose, rx.frequency, rx.duration].filter(Boolean).join(" · ")}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function PrescriptionCard({ rx, onViewImage }) {
  const hasSoap = rx.visit?.soap;
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
      <div className="flex gap-4 p-4">
        {rx.imageUrl ? (
          <img
            src={rx.imageUrl}
            alt="prescription"
            className="w-20 h-20 object-cover rounded-lg border border-border shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => onViewImage(rx.imageUrl)}
          />
        ) : (
          <div className="w-20 h-20 bg-secondary rounded-lg flex items-center justify-center shrink-0">
            <FileImage className="w-8 h-8 text-muted-foreground" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="font-semibold text-sm truncate">{rx.doctorName || "Unknown Doctor"}</p>
            <p className="text-xs text-muted-foreground shrink-0">{formatDate(rx.uploadedAt || rx.createdAt)}</p>
          </div>
          <div className="mt-2 space-y-1">
            {rx.extractedMeds?.slice(0, 3).map((med, i) => (
              <div key={i} className="flex items-center gap-1.5 text-xs">
                <Pill className="w-3 h-3 text-muted-foreground" />
                <span className="font-medium">{med.drug}</span>
                {med.dose && <span className="text-muted-foreground">{med.dose}</span>}
              </div>
            ))}
            {rx.extractedMeds?.length > 3 && (
              <p className="text-xs text-muted-foreground">+{rx.extractedMeds.length - 3} more</p>
            )}
          </div>
          <div className="flex items-center gap-3 mt-3">
            {rx.imageUrl && (
              <button
                onClick={() => onViewImage(rx.imageUrl)}
                className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                View image
              </button>
            )}
            {hasSoap && (
              <button
                onClick={() => setExpanded(!expanded)}
                className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <FileText className="w-3.5 h-3.5" />
                {expanded ? "Hide SOAP" : "View SOAP"}
              </button>
            )}
          </div>
        </div>
      </div>

      {expanded && hasSoap && (
        <div className="border-t border-border p-4 bg-secondary/20">
          <SoapPanel visit={rx.visit} />
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors mt-4"
          >
            <Printer className="w-3.5 h-3.5" />
            Print SOAP note
          </button>
        </div>
      )}
    </div>
  );
}

export default function PrescriptionsPage() {
  const router = useRouter();
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewImage, setViewImage] = useState(null);

  useEffect(() => {
    fetch("/api/prescriptions")
      .then((r) => r.json())
      .then(({ prescriptions }) => setPrescriptions(prescriptions || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="max-w-2xl mx-auto px-4 pb-6 space-y-4">
        <div className="flex items-center justify-between pt-4">
          <h1 className="text-2xl md:text-3xl">Prescriptions</h1>
          <button
            onClick={() => router.push("/prescriptions/upload")}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:opacity-90 transition-opacity"
          >
            <Plus className="w-4 h-4" />
            Upload
          </button>
        </div>

        {loading ? (
          <p className="text-muted-foreground text-sm text-center py-8">Loading...</p>
        ) : prescriptions.length === 0 ? (
          <div className="text-center py-16">
            <FileImage className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-40" />
            <p className="text-muted-foreground">No prescriptions yet.</p>
            <button
              onClick={() => router.push("/prescriptions/upload")}
              className="mt-4 text-sm underline text-muted-foreground hover:text-foreground"
            >
              Upload your first prescription
            </button>
          </div>
        ) : (
          <div className="grid gap-4">
            {prescriptions.map((rx) => (
              <PrescriptionCard key={rx._id} rx={rx} onViewImage={setViewImage} />
            ))}
          </div>
        )}
      </div>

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
    </>
  );
}
