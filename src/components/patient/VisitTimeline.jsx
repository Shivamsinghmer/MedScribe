"use client";
import { useState } from "react";
import { ChevronDown, ChevronUp, Stethoscope, Pill } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function VisitTimeline({ visits }) {
  const [expanded, setExpanded] = useState(null);

  if (!visits?.length) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <Stethoscope className="w-12 h-12 mx-auto mb-3 opacity-30" />
        <p>No visits yet.</p>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="absolute left-6 top-0 bottom-0 w-px bg-border" />
      <div className="space-y-4">
        {visits.map((visit, idx) => (
          <div key={visit._id} className="relative pl-14">
            <div className="absolute left-4 top-4 w-4 h-4 rounded-full bg-primary border-2 border-background" />
            <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
              <button
                className="w-full flex items-start justify-between p-4 text-left hover:bg-accent/50 transition-colors"
                onClick={() => setExpanded(expanded === idx ? null : idx)}
              >
                <div>
                  <p className="font-semibold text-sm">{formatDate(visit.date || visit.createdAt)}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Dr. {visit.doctorId?.name || "Unknown"}{" "}
                    {visit.doctorId?.specialization && `· ${visit.doctorId.specialization}`}
                  </p>
                  {visit.soap?.subjective?.chiefComplaint && (
                    <p className="text-sm mt-1 text-foreground">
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
                {expanded === idx ? (
                  <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0 mt-1" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0 mt-1" />
                )}
              </button>

              {expanded === idx && (
                <div className="border-t border-border p-4 space-y-4 text-sm">
                  {visit.soap && (
                    <div className="space-y-2">
                      {visit.soap.subjective?.history && (
                        <div>
                          <span className="text-xs font-bold uppercase text-muted-foreground">History</span>
                          <p className="mt-0.5">{visit.soap.subjective.history}</p>
                        </div>
                      )}
                      {visit.soap.objective?.vitals && (
                        <div>
                          <span className="text-xs font-bold uppercase text-muted-foreground">Vitals</span>
                          <p className="mt-0.5">{visit.soap.objective.vitals}</p>
                        </div>
                      )}
                      {visit.soap.assessment && (
                        <div>
                          <span className="text-xs font-bold uppercase text-muted-foreground">Assessment</span>
                          <p className="mt-0.5">{visit.soap.assessment}</p>
                        </div>
                      )}
                      {visit.soap.plan && (
                        <div>
                          <span className="text-xs font-bold uppercase text-muted-foreground">Plan</span>
                          <p className="mt-0.5">{visit.soap.plan}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {visit.prescriptions?.length > 0 && (
                    <div>
                      <span className="text-xs font-bold uppercase text-muted-foreground block mb-2">
                        Prescriptions
                      </span>
                      <div className="space-y-1">
                        {visit.prescriptions.map((rx, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <Pill className="w-3 h-3 text-muted-foreground shrink-0" />
                            <span className="font-medium">{rx.drug}</span>
                            <span className="text-muted-foreground">
                              {[rx.dose, rx.frequency, rx.duration].filter(Boolean).join(" · ")}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
