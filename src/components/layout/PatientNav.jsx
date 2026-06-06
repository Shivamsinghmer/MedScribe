"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, FileText, Stethoscope } from "lucide-react";
import { useUser, UserButton } from "@clerk/nextjs";

const navItems = [
  { href: "/home",          label: "Home",          icon: Home },
  { href: "/prescriptions", label: "Prescriptions", icon: FileText },
];

export default function PatientNav() {
  const pathname = usePathname();
  const { user } = useUser();

  return (
    <nav className="bg-card border-b border-border sticky top-0 z-30">
      <div className="max-w-2xl mx-auto px-4 flex items-center justify-between h-14">

        {/* Brand */}
        <Link href="/home" className="flex items-center gap-2 shrink-0">
          <Stethoscope className="w-4 h-4" />
          <span className="font-bold text-base" style={{ fontFamily: "var(--font-display)" }}>
            MedScribe
          </span>
        </Link>

        {/* Nav links */}
        <div className="flex items-center gap-1">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                pathname.startsWith(href)
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="hidden xs:inline">{label}</span>
            </Link>
          ))}
        </div>

        {/* Right: Clerk UserButton — visible on all screen sizes */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs text-muted-foreground hidden sm:block truncate max-w-28">
            {user?.firstName || user?.emailAddresses?.[0]?.emailAddress?.split("@")[0]}
          </span>
          <UserButton
            afterSignOutUrl="/"
            appearance={{ elements: { avatarBox: "w-8 h-8" } }}
          />
        </div>
      </div>
    </nav>
  );
}
