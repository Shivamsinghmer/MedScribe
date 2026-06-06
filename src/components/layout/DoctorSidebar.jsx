"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Stethoscope, Menu, X } from "lucide-react";
import { useUser, UserButton } from "@clerk/nextjs";
import { useState } from "react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/patients",  label: "Patients",  icon: Users },
];

/* ─── Desktop sidebar ─────────────────────────────────────────── */
function DesktopSidebar({ pathname, user }) {
  return (
    <aside className="hidden md:flex w-60 bg-sidebar border-r border-sidebar-border flex-col h-screen sticky top-0 shrink-0">
      {/* Brand */}
      <div className="p-5 border-b border-sidebar-border">
        <div className="flex items-center gap-2">
          <Stethoscope className="w-4 h-4 text-sidebar-foreground" />
          <span className="text-lg font-bold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
            MedScribe
          </span>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 p-3 space-y-0.5">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              pathname.startsWith(href)
                ? "bg-sidebar-primary text-sidebar-primary-foreground"
                : "text-sidebar-foreground hover:bg-sidebar-accent"
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </Link>
        ))}
      </nav>

      {/* Bottom: Clerk UserButton + name */}
      <div className="p-4 border-t border-sidebar-border flex items-center gap-3">
        <UserButton
          afterSignOutUrl="/"
          appearance={{ elements: { avatarBox: "w-8 h-8" } }}
        />
        <div className="min-w-0">
          <p className="text-sm font-medium truncate text-sidebar-foreground">
            {user?.fullName || user?.firstName || "Doctor"}
          </p>
          <p className="text-xs text-muted-foreground truncate">
            {user?.emailAddresses?.[0]?.emailAddress}
          </p>
        </div>
      </div>
    </aside>
  );
}

/* ─── Mobile top bar + slide-in drawer ───────────────────────────── */
function MobileHeader({ pathname, user }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Fixed top bar */}
      <header className="md:hidden fixed top-0 inset-x-0 z-40 h-14 bg-card border-b border-border flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Stethoscope className="w-4 h-4" />
          <span className="font-bold text-base tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
            MedScribe
          </span>
        </div>
        <div className="flex items-center gap-3">
          {/* Clerk UserButton always visible in top bar */}
          <UserButton
            afterSignOutUrl="/"
            appearance={{ elements: { avatarBox: "w-8 h-8" } }}
          />
          <button
            onClick={() => setOpen(true)}
            className="p-2 rounded-lg hover:bg-accent transition-colors"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Drawer backdrop */}
      {open && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Drawer panel */}
      <div
        className={`md:hidden fixed top-0 left-0 h-full w-72 z-50 bg-card border-r border-border flex flex-col transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div className="flex items-center gap-3">
            <UserButton
              afterSignOutUrl="/"
              appearance={{ elements: { avatarBox: "w-9 h-9" } }}
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate max-w-40">
                {user?.fullName || user?.firstName || "Doctor"}
              </p>
              <p className="text-xs text-muted-foreground truncate max-w-40">
                {user?.emailAddresses?.[0]?.emailAddress}
              </p>
            </div>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="p-2 rounded-lg hover:bg-accent transition-colors shrink-0"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav links */}
        <nav className="flex-1 p-3 space-y-0.5">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                pathname.startsWith(href)
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground hover:bg-accent"
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              {label}
            </Link>
          ))}
        </nav>

        <p className="px-5 pb-5 pt-3 text-xs text-muted-foreground border-t border-border">
          Tap your avatar to manage your profile or sign out.
        </p>
      </div>
    </>
  );
}

/* ─── Exported component ─────────────────────────────────────────── */
export default function DoctorSidebar() {
  const pathname = usePathname();
  const { user } = useUser();

  return (
    <>
      <DesktopSidebar pathname={pathname} user={user} />
      <MobileHeader pathname={pathname} user={user} />
    </>
  );
}
