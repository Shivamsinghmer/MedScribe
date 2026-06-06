"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import {
  Plus, Users, Calendar, Clock, ChevronRight, ChevronDown, ChevronUp,
  X, Pill, Stethoscope
} from "lucide-react";
import { formatDate } from "@/lib/utils";

function NewSessionModal({ onClose, onStart }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [matchType, setMatchType] = useState("none"); // email | new_email | name_conflict | new_name | search | none
  const [matchedPatient, setMatchedPatient] = useState(null);
  const [priorVisits, setPriorVisits] = useState([]);
  const [matches, setMatches] = useState([]); // search dropdown matches
  const [loadingPatient, setLoadingPatient] = useState(false);
  const [showPriorVisits, setShowPriorVisits] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  // Track previous name so we can clear the selection on the *next* render
  // (React-supported "set state during render" pattern, no cascading effect).
  const [prevName, setPrevName] = useState(name);
  if (prevName !== name) {
    setPrevName(name);
    setSelectedPatientId(null);
  }

  // Debounced lookup — email takes priority; otherwise search by name (?q=)
  // for the autocomplete dropdown.
  useEffect(() => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanQ     = name.trim();
    const params = new URLSearchParams();
    if (cleanEmail) params.set("email", cleanEmail);
    else if (cleanQ.length >= 2) params.set("q", cleanQ);

    const t = setTimeout(async () => {
      if (!params.toString()) {
        setMatchType("none");
        setMatchedPatient(null);
        setPriorVisits([]);
        setMatches([]);
        setLoadingPatient(false);
        return;
      }
      setLoadingPatient(true);
      try {
        const res = await fetch(`/api/patients/match?${params.toString()}`);
        if (!res.ok) {
          setMatchType("none");
          setMatchedPatient(null);
          setPriorVisits([]);
          setMatches([]);
          return;
        }
        const data = await res.json();
        setMatchType(data.matchType || "none");
        setMatchedPatient(data.patient || null);
        setPriorVisits(data.visits || []);
        setMatches(data.matches || []);
      } catch {
        setMatchType("none");
        setMatchedPatient(null);
        setPriorVisits([]);
        setMatches([]);
      } finally {
        setLoadingPatient(false);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [email, name]);

  const pickPatient = (p) => {
    setName(p.name || "");
    setEmail(p.email && !p.email.includes("@medscribe.placeholder") ? p.email : "");
    setSelectedPatientId(p._id);
    setShowDropdown(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    await onStart(name.trim(), email.trim(), selectedPatientId);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-card rounded-t-2xl sm:rounded-2xl border border-border shadow-lg w-full sm:max-w-md p-5 sm:p-6 pb-8 sm:pb-6 max-h-[92dvh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-xl font-semibold">Start New Session</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name — required, with inline typeahead dropdown */}
          <div>
            <label className="text-sm font-medium block mb-1.5">
              Patient Name <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              required
              autoFocus
              autoComplete="off"
              className="w-full bg-background border border-input rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="e.g. Rahul Verma"
              value={name}
              onChange={(e) => { setName(e.target.value); setShowDropdown(true); }}
              onFocus={() => setShowDropdown(true)}
              onBlur={() => setTimeout(() => setShowDropdown(false), 120)}
            />

            {/* Inline dropdown of matches — flows in the layout, no overlap */}
            {showDropdown && !selectedPatientId && matches.length > 0 && (
              <div className="mt-2 bg-popover border border-border rounded-xl shadow-sm overflow-hidden">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground px-3 py-2 border-b border-border bg-muted/40">
                  Existing patients · pick one or keep typing
                </p>
                <ul className="max-h-44 overflow-y-auto">
                  {matches.map((p) => (
                    <li key={p._id}>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => pickPatient(p)}
                        className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-accent transition-colors"
                      >
                        <div className="w-7 h-7 rounded-full bg-primary/10 text-primary font-semibold flex items-center justify-center text-xs shrink-0">
                          {p.name?.[0]?.toUpperCase() || "?"}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium truncate">{p.name}</p>
                          <p className="text-[11px] text-muted-foreground truncate">
                            {p.email && !p.email.includes("@medscribe.placeholder")
                              ? p.email
                              : "Walk-in (no email)"}
                          </p>
                        </div>
                      </button>
                    </li>
                  ))}
                  <li>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => setShowDropdown(false)}
                      className="w-full flex items-center gap-3 px-3 py-2 text-left text-muted-foreground hover:bg-accent transition-colors border-t border-border"
                    >
                      <div className="w-7 h-7 rounded-full border border-dashed border-muted-foreground/40 flex items-center justify-center shrink-0">
                        <Plus className="w-3 h-3" />
                      </div>
                      <span className="text-xs">
                        Create new patient named <span className="font-semibold text-foreground">&ldquo;{name.trim()}&rdquo;</span>
                      </span>
                    </button>
                  </li>
                </ul>
              </div>
            )}
          </div>

          {/* Email — optional, used to disambiguate "same person" */}
          <div>
            <label className="text-sm font-medium block mb-1.5">
              Patient Email <span className="text-muted-foreground font-normal">(optional)</span>
            </label>
            <input
              type="email"
              className="w-full bg-background border border-input rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-60"
              placeholder="patient@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={!!selectedPatientId}
            />
            <p className="text-xs text-muted-foreground mt-1.5">
              If this patient has used MedScribe before with this email, we&apos;ll link to their record. Leave blank for a walk-in.
            </p>
          </div>

          {loadingPatient && (
            <p className="text-xs text-muted-foreground">Looking up patient…</p>
          )}

          {/* A patient was selected from the dropdown */}
          {selectedPatientId && matchedPatient && (
            <div className="bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900 rounded-xl p-3 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300 font-semibold flex items-center justify-center text-xs">
                  {matchedPatient.name?.[0]?.toUpperCase() || "?"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-green-900 dark:text-green-200">Selected existing patient</p>
                  <p className="text-xs text-green-700/80 dark:text-green-400/80 truncate">
                    {matchedPatient.name}{matchedPatient.email && !matchedPatient.email.includes("@medscribe.placeholder") ? ` · ${matchedPatient.email}` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => { setSelectedPatientId(null); setName(""); setEmail(""); }}
                  className="text-green-700/70 hover:text-green-900 dark:text-green-300/70 dark:hover:text-green-100"
                  aria-label="Clear selection"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {priorVisits.length > 0 && (
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => setShowPriorVisits((v) => !v)}
                    className="w-full flex items-center justify-between text-xs font-medium text-green-800/80 dark:text-green-300/80 hover:text-green-900 dark:hover:text-green-200 py-1.5"
                  >
                    <span className="flex items-center gap-1.5">
                      <Stethoscope className="w-3.5 h-3.5" />
                      {priorVisits.length} prior visit{priorVisits.length !== 1 ? "s" : ""} with you
                    </span>
                    {showPriorVisits ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                  {showPriorVisits && (
                    <div className="mt-1.5 space-y-1 max-h-48 overflow-y-auto">
                      {priorVisits.map((v) => (
                        <div key={v._id} className="bg-background rounded-lg px-2.5 py-1.5 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{formatDate(v.createdAt)}</span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                              v.status === "live"
                                ? "bg-green-100 text-green-700"
                                : "bg-secondary text-muted-foreground"
                            }`}>
                              {v.status}
                            </span>
                          </div>
                          {v.soap?.subjective?.chiefComplaint && (
                            <p className="text-muted-foreground mt-0.5 truncate">
                              {v.soap.subjective.chiefComplaint}
                            </p>
                          )}
                          {v.prescriptions?.length > 0 && (
                            <p className="text-muted-foreground mt-0.5">
                              <Pill className="w-2.5 h-2.5 inline mr-1" />
                              {v.prescriptions.length} medicine{v.prescriptions.length !== 1 ? "s" : ""}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* No selection, but exact name matches existing patient(s) — could be different person */}
          {!selectedPatientId && matchType === "name_conflict" && matches.length > 0 && (
            <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-xl p-3 text-sm">
              <p className="font-medium text-amber-900 dark:text-amber-200">A patient with this name already exists.</p>
              <p className="text-xs text-amber-800/80 dark:text-amber-300/80 mt-0.5">
                {matches.length === 1
                  ? `A record for "${matches[0].name}" already exists.`
                  : `${matches.length} patients named "${name.trim()}" already exist.`}
                {" "}If it&apos;s the same person, pick them from the list above. Otherwise a new record will be created.
              </p>
            </div>
          )}

          {/* No selection and no matches — new patient */}
          {!selectedPatientId && (matchType === "new_email" || matchType === "new_name") && (name.trim() || email.trim()) && (
            <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 rounded-xl p-3 text-sm">
              <p className="font-medium text-blue-900 dark:text-blue-200">New patient</p>
              <p className="text-xs text-blue-800/80 dark:text-blue-300/80 mt-0.5">
                A fresh record will be created for this session.
              </p>
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 bg-secondary text-secondary-foreground rounded-xl text-sm font-medium hover:opacity-90"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !name.trim()}
              className="flex-1 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "Starting…" : "Start Session"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function DoctorDashboard() {
  const router = useRouter();
  const { user, isLoaded } = useUser();
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [expandedVisit, setExpandedVisit] = useState(null);

  // Client-side role guard
  useEffect(() => {
    if (!isLoaded) return;
    const role = user?.publicMetadata?.role || user?.unsafeMetadata?.role;
    if (role && role !== "doctor") router.replace("/home");
  }, [isLoaded, user, router]);

  useEffect(() => {
    fetch("/api/visits")
      .then((r) => r.json())
      .then(({ visits }) => setVisits(visits || []))
      .finally(() => setLoading(false));
  }, []);

  const startSession = async (patientName, patientEmail, patientId) => {
    try {
      const res = await fetch("/api/visits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patientName, patientEmail, patientId }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Failed to start session");
        return;
      }
      setShowModal(false);
      router.push(`/session/${data.sessionId}`);
    } catch {
      alert("Failed to start session");
    }
  };

  const today = new Date().toDateString();
  const sessionsToday = visits.filter(
    (v) => new Date(v.createdAt).toDateString() === today
  ).length;

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-4 md:space-y-6">
      {showModal && (
        <NewSessionModal
          onClose={() => setShowModal(false)}
          onStart={startSession}
        />
      )}

      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl md:text-3xl truncate">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Welcome back, Dr. {user?.fullName?.split(" ")[0] || "Doctor"}
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl font-semibold hover:opacity-90 transition-opacity shadow-md shrink-0 text-sm active:scale-[0.97]"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden xs:inline">New Session</span>
          <span className="xs:hidden">New</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 md:gap-4">
        {[
          { icon: Users,    label: "Patients",   value: new Set(visits.filter(v => v.patientId).map((v) => String(v.patientId?._id || v.patientId))).size },
          { icon: Calendar, label: "Today",      value: sessionsToday },
          { icon: Clock,    label: "Total",      value: visits.length },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="bg-card rounded-xl border border-border p-3 md:p-4 shadow-sm">
            <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="text-[10px] md:text-xs uppercase tracking-wider truncate">{label}</span>
            </div>
            <p className="text-2xl md:text-3xl font-semibold">{value}</p>
          </div>
        ))}
      </div>

      {/* Sessions list */}
      <div className="bg-card rounded-xl border border-border shadow-sm">
        <div className="px-4 py-3 border-b border-border flex items-center justify-between">
          <h2 className="font-semibold">Sessions</h2>
          <button
            onClick={() => router.push("/patients")}
            className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
          >
            <Stethoscope className="w-3.5 h-3.5" />
            View all patients
          </button>
        </div>

        {loading ? (
          <div className="p-8 text-center text-muted-foreground text-sm">Loading…</div>
        ) : visits.length === 0 ? (
          <div className="p-8 text-center">
            <Stethoscope className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-30" />
            <p className="text-muted-foreground text-sm">No sessions yet.</p>
            <button
              onClick={() => setShowModal(true)}
              className="mt-3 text-sm underline text-muted-foreground hover:text-foreground"
            >
              Start your first session
            </button>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {visits.slice(0, 20).map((visit, idx) => (
              <div key={visit._id}>
                <div
                  className="flex items-center justify-between p-4 hover:bg-accent/40 transition-colors cursor-pointer"
                  onClick={() => {
                    if (visit.status === "live") {
                      router.push(`/session/${visit.sessionId}`);
                    } else {
                      setExpandedVisit(expandedVisit === idx ? null : idx);
                    }
                  }}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-xs font-semibold text-secondary-foreground shrink-0">
                      {visit.patientId?.name?.[0]?.toUpperCase() || "?"}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm truncate">
                        {visit.patientId?.name || "Anonymous patient"}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">
                        {formatDate(visit.createdAt)}
                        {visit.soap?.subjective?.chiefComplaint &&
                          ` · ${visit.soap.subjective.chiefComplaint}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {visit.prescriptions?.length > 0 && (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Pill className="w-3 h-3" />
                        {visit.prescriptions.length}
                      </span>
                    )}
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      visit.status === "live"
                        ? "bg-green-100 text-green-700"
                        : "bg-secondary text-muted-foreground"
                    }`}>
                      {visit.status}
                    </span>
                    {visit.status === "live"
                      ? <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      : expandedVisit === idx
                        ? <ChevronUp className="w-4 h-4 text-muted-foreground" />
                        : <ChevronDown className="w-4 h-4 text-muted-foreground" />
                    }
                  </div>
                </div>

                {/* Expanded SOAP view */}
                {expandedVisit === idx && visit.status === "completed" && (
                  <div className="border-t border-border bg-background px-4 py-4 space-y-3 text-sm">
                    <div className="grid sm:grid-cols-2 gap-3">
                      {visit.soap?.subjective?.chiefComplaint && (
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Chief Complaint</p>
                          <p>{visit.soap.subjective.chiefComplaint}</p>
                        </div>
                      )}
                      {visit.soap?.objective?.vitals && (
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Vitals</p>
                          <p className="font-mono text-xs">{visit.soap.objective.vitals}</p>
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
                        <div className="space-y-1">
                          {visit.prescriptions.map((rx, i) => (
                            <div key={i} className="flex items-center gap-2 bg-card rounded-lg px-3 py-1.5">
                              <Pill className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                              <span className="font-medium text-sm">{rx.drug}</span>
                              <span className="text-muted-foreground text-xs">
                                {[rx.dose, rx.frequency, rx.duration].filter(Boolean).join(" · ")}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {visit.patientId?._id && (
                      <button
                        onClick={() => router.push(`/patients/${visit.patientId._id}`)}
                        className="text-xs underline text-muted-foreground hover:text-foreground"
                      >
                        View full patient profile →
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
