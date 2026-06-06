"use client";

import { Sparkles, Edit3, Check } from "lucide-react";
import { useState, useEffect } from "react";

const fields = [
  {
    section: "Subjective",
    color: "border-l-blue-400",
    fields: [
      { key: "soap.subjective.chiefComplaint", label: "Chief Complaint" },
      { key: "soap.subjective.history", label: "History" },
    ],
  },
  {
    section: "Objective",
    color: "border-l-green-400",
    fields: [
      { key: "soap.objective.vitals", label: "Vitals" },
      { key: "soap.objective.examination", label: "Examination" },
    ],
  },
  {
    section: "Assessment",
    color: "border-l-yellow-400",
    fields: [{ key: "soap.assessment", label: "Assessment" }],
  },
  {
    section: "Plan",
    color: "border-l-orange-400",
    fields: [{ key: "soap.plan", label: "Plan" }],
  },
];

function getNestedValue(obj, path) {
  return path.split(".").reduce((acc, key) => acc?.[key] ?? "", obj);
}

function setNestedValue(obj, path, value) {
  const keys = path.split(".");
  const result = { ...obj };
  let current = result;
  for (let i = 0; i < keys.length - 1; i++) {
    current[keys[i]] = { ...current[keys[i]] };
    current = current[keys[i]];
  }
  current[keys[keys.length - 1]] = value;
  return result;
}

function hasContent(data) {
  return (
    getNestedValue(data, "soap.subjective.chiefComplaint") ||
    getNestedValue(data, "soap.subjective.history") ||
    getNestedValue(data, "soap.objective.vitals") ||
    getNestedValue(data, "soap.objective.examination") ||
    getNestedValue(data, "soap.assessment") ||
    getNestedValue(data, "soap.plan")
  );
}

export default function SOAPNote({ data, onChange, generatedAt }) {
  const [justGenerated, setJustGenerated] = useState(false);
  const filled = hasContent(data);

  // Brief "Auto-generated" badge for 3s after generation, then switches to "Edited"
  useEffect(() => {
    if (!generatedAt || !filled) return;
    setJustGenerated(false);
    const t = setTimeout(() => setJustGenerated(true), 3000);
    return () => clearTimeout(t);
  }, [generatedAt]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleChange = (path, value) => {
    const updated = setNestedValue(data, path, value);
    onChange?.(updated);
  };

  return (
    <div className="space-y-4">
      {/* Header — indicates auto-generated status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="font-semibold">SOAP Note</h2>
          {filled && (
            <span className={`inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${
              justGenerated
                ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
                : "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
            }`}>
              {justGenerated ? <Check className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
              {justGenerated ? "Edited" : "Auto-generated"}
            </span>
          )}
        </div>
        {filled && (
          <span className="text-[11px] text-muted-foreground flex items-center gap-1">
            <Edit3 className="w-3 h-3" />
            Tap any field to edit
          </span>
        )}
      </div>

      {fields.map(({ section, color, fields: sectionFields }) => (
        <div key={section} className={`bg-card rounded-xl border border-border ${color} border-l-4 p-4 shadow-sm`}>
          <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">
            {section}
          </h3>
          <div className="space-y-3">
            {sectionFields.map(({ key, label }) => (
              <div key={key}>
                <label className="text-xs text-muted-foreground mb-1 block">{label}</label>
                <textarea
                  className="w-full bg-background border border-input rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring min-h-[60px]"
                  value={getNestedValue(data, key)}
                  onChange={(e) => handleChange(key, e.target.value)}
                  placeholder={`Enter ${label.toLowerCase()}…`}
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

