import PatientNav from "@/components/layout/PatientNav";

export default function PatientLayout({ children }) {
  return (
    <div className="min-h-screen">
      <PatientNav />
      <main>{children}</main>
    </div>
  );
}
