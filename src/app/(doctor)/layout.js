import DoctorSidebar from "@/components/layout/DoctorSidebar";

export default function DoctorLayout({ children }) {
  return (
    <div className="flex min-h-screen">
      <DoctorSidebar />
      {/* pt-14 on mobile to clear the fixed top bar; no padding on md+ where sidebar is sticky */}
      <main className="flex-1 overflow-auto pt-14 md:pt-0">
        {children}
      </main>
    </div>
  );
}
