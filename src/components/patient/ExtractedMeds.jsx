"use client";
import { useState } from "react";
import { Pill, Trash2, Check, X } from "lucide-react";

export default function ExtractedMeds({ meds: initialMeds, doctorName, imagePreview, onSave, onDiscard }) {
  const [meds, setMeds] = useState(initialMeds);

  const updateMed = (idx, field, value) => {
    setMeds(meds.map((m, i) => (i === idx ? { ...m, [field]: value } : m)));
  };

  const removeMed = (idx) => {
    setMeds(meds.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-4">
      {imagePreview && (
        <img src={imagePreview} alt="prescription" className="w-full max-h-48 object-contain rounded-xl border border-border" />
      )}

      {doctorName && (
        <p className="text-sm text-muted-foreground">
          Prescribed by: <strong className="text-foreground">{doctorName}</strong>
        </p>
      )}

      <div className="space-y-2">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Extracted Medicines
        </h3>
        {meds.map((med, idx) => (
          <div key={idx} className="group bg-card border border-border rounded-lg p-3 flex gap-3">
            <Pill className="w-4 h-4 text-muted-foreground shrink-0 mt-1" />
            <div className="flex-1 grid grid-cols-2 gap-2">
              <input
                className="col-span-2 bg-transparent text-sm font-semibold border-b border-input pb-1 focus:outline-none focus:border-ring"
                value={med.drug}
                onChange={(e) => updateMed(idx, "drug", e.target.value)}
                placeholder="Drug name"
              />
              <input
                className="bg-transparent text-xs text-muted-foreground border-b border-input pb-1 focus:outline-none"
                value={med.dose}
                onChange={(e) => updateMed(idx, "dose", e.target.value)}
                placeholder="Dose"
              />
              <input
                className="bg-transparent text-xs text-muted-foreground border-b border-input pb-1 focus:outline-none"
                value={med.frequency}
                onChange={(e) => updateMed(idx, "frequency", e.target.value)}
                placeholder="Frequency"
              />
              <input
                className="col-span-2 bg-transparent text-xs text-muted-foreground border-b border-input pb-1 focus:outline-none"
                value={med.duration}
                onChange={(e) => updateMed(idx, "duration", e.target.value)}
                placeholder="Duration"
              />
            </div>
            <button
              onClick={() => removeMed(idx)}
              className="text-destructive/40 hover:text-destructive active:text-destructive transition-colors self-start mt-1 shrink-0"
              aria-label="Remove medicine"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => onSave(meds)}
          className="flex-1 flex items-center justify-center gap-2 py-3 bg-primary text-primary-foreground rounded-xl font-medium hover:opacity-90 transition-opacity"
        >
          <Check className="w-4 h-4" />
          Save Prescription
        </button>
        <button
          onClick={onDiscard}
          className="flex items-center justify-center gap-2 px-4 py-3 bg-secondary text-secondary-foreground rounded-xl font-medium hover:opacity-90 transition-opacity"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
