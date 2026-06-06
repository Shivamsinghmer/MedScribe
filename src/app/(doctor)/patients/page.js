"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Users, ChevronRight, Calendar } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function PatientsPage() {
  const router = useRouter();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/patients")
      .then((r) => r.json())
      .then(({ patients }) => setPatients(patients || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = patients.filter(
    (p) =>
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-4 md:space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl md:text-3xl">Patients</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {patients.length} patient{patients.length !== 1 ? "s" : ""} across all sessions
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          className="w-full bg-card border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* List */}
      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-muted-foreground text-sm">Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center">
            <Users className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-30" />
            <p className="text-muted-foreground text-sm">
              {search ? "No patients match your search." : "No patients yet. Start a session with a linked patient."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filtered.map((patient) => (
              <button
                key={patient._id}
                onClick={() => router.push(`/patients/${patient._id}`)}
                className="w-full flex items-center justify-between p-4 hover:bg-accent/50 transition-colors text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-sm font-semibold text-secondary-foreground shrink-0">
                    {patient.name?.[0]?.toUpperCase() || "?"}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{patient.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{patient.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-right shrink-0">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      {patient.visitCount} visit{patient.visitCount !== 1 ? "s" : ""}
                    </p>
                    <p className="hidden sm:flex text-xs text-muted-foreground items-center gap-1 justify-end mt-0.5">
                      <Calendar className="w-3 h-3" />
                      {formatDate(patient.lastVisit)}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
