"use client";
import { useRef } from "react";
import { Trash2, Plus, Printer } from "lucide-react";
import { useReactToPrint } from "react-to-print";

export default function PrescriptionCard({ prescriptions, onChange, doctorName, patientName, date }) {
  const printRef = useRef(null);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Prescription_${patientName || "Patient"}_${date || new Date().toLocaleDateString()}`,
  });

  const addRow = () => {
    onChange?.([
      ...prescriptions,
      { drug: "", dose: "", frequency: "", duration: "", notes: "" },
    ]);
  };

  const removeRow = (idx) => {
    onChange?.(prescriptions.filter((_, i) => i !== idx));
  };

  const updateRow = (idx, field, value) => {
    const updated = prescriptions.map((p, i) =>
      i === idx ? { ...p, [field]: value } : p
    );
    onChange?.(updated);
  };

  return (
    <div className="bg-card rounded-xl border border-border shadow-sm">
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h3 className="font-semibold text-foreground">Prescription</h3>
        <button
          onClick={handlePrint}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <Printer className="w-4 h-4" />
          Print
        </button>
      </div>

      <div className="p-4 space-y-3">
        {prescriptions.length === 0 ? (
          <p className="text-sm text-muted-foreground italic text-center py-4">
            No prescriptions yet. They'll appear after processing.
          </p>
        ) : (
          prescriptions.map((rx, idx) => (
            <div key={idx} className="group flex gap-2 p-3 bg-background rounded-lg border border-border">
              <div className="flex-1 grid grid-cols-2 gap-x-3 gap-y-2">
                <input
                  className="col-span-2 bg-transparent text-sm font-semibold border-b border-input pb-1 focus:outline-none focus:border-ring"
                  placeholder="Drug name"
                  value={rx.drug}
                  onChange={(e) => updateRow(idx, "drug", e.target.value)}
                />
                <input
                  className="bg-transparent text-xs text-muted-foreground border-b border-input pb-1 focus:outline-none focus:border-ring"
                  placeholder="Dose"
                  value={rx.dose}
                  onChange={(e) => updateRow(idx, "dose", e.target.value)}
                />
                <input
                  className="bg-transparent text-xs text-muted-foreground border-b border-input pb-1 focus:outline-none focus:border-ring"
                  placeholder="Frequency"
                  value={rx.frequency}
                  onChange={(e) => updateRow(idx, "frequency", e.target.value)}
                />
                <input
                  className="bg-transparent text-xs text-muted-foreground border-b border-input pb-1 focus:outline-none focus:border-ring"
                  placeholder="Duration"
                  value={rx.duration}
                  onChange={(e) => updateRow(idx, "duration", e.target.value)}
                />
                <input
                  className="bg-transparent text-xs text-muted-foreground border-b border-input pb-1 focus:outline-none focus:border-ring"
                  placeholder="Notes (optional)"
                  value={rx.notes || ""}
                  onChange={(e) => updateRow(idx, "notes", e.target.value)}
                />
              </div>
              <button
                onClick={() => removeRow(idx)}
                className="text-destructive/40 hover:text-destructive active:text-destructive transition-colors self-start mt-1 shrink-0"
                aria-label="Remove medicine"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}

        <button
          onClick={addRow}
          className="w-full flex items-center justify-center gap-2 py-2 border border-dashed border-border rounded-lg text-sm text-muted-foreground hover:text-foreground hover:border-foreground transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add medicine
        </button>
      </div>

      {/* Hidden print template */}
      <div className="hidden">
        <div ref={printRef} className="p-8 max-w-2xl mx-auto font-sans">
          <div className="border-b-2 border-gray-800 pb-4 mb-6">
            <h1 className="text-2xl font-bold">{doctorName || "Doctor"}</h1>
            <p className="text-gray-600 text-sm">MedScribe — Digital Prescription</p>
          </div>
          <div className="flex justify-between mb-6 text-sm text-gray-600">
            <span>Patient: <strong>{patientName || "—"}</strong></span>
            <span>Date: <strong>{date || new Date().toLocaleDateString("en-IN")}</strong></span>
          </div>
          <h2 className="text-lg font-bold mb-3">℞ Prescription</h2>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-gray-300">
                <th className="text-left py-2 pr-4">Drug</th>
                <th className="text-left py-2 pr-4">Dose</th>
                <th className="text-left py-2 pr-4">Frequency</th>
                <th className="text-left py-2">Duration</th>
              </tr>
            </thead>
            <tbody>
              {prescriptions.map((rx, i) => (
                <tr key={i} className="border-b border-gray-100">
                  <td className="py-2 pr-4 font-medium">{rx.drug}</td>
                  <td className="py-2 pr-4">{rx.dose}</td>
                  <td className="py-2 pr-4">{rx.frequency}</td>
                  <td className="py-2">{rx.duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-12 text-right">
            <div className="border-t border-gray-800 pt-2 inline-block">
              <p className="text-sm">{doctorName || "Doctor's Signature"}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
