"use client";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useScroll } from "@/hooks/use-scroll";
import { MobileNav } from "@/components/mobile-nav";
import { UserButton, useUser } from "@clerk/nextjs";

export const navLinks = [
	{ label: "How it works", href: "#how-it-works" },
	{ label: "For Doctors",  href: "/sign-up?role=doctor" },
	{ label: "For Patients", href: "/sign-up?role=patient" },
];

export function Header() {
	const scrolled = useScroll(40);
	const { isLoaded, isSignedIn } = useUser();

	return (
		<header
			className={cn(
				"fixed left-0 right-0 top-0 z-50 w-full transition-all duration-300 ease-out",
				scrolled ? "px-4 pt-3" : ""
			)}
		>
			{/* Inner nav — flex on mobile, grid-cols-3 on md+ */}
			<nav
				className={cn(
					"mx-auto items-center transition-all duration-300 ease-out",
					"flex justify-between md:grid md:grid-cols-3",
					scrolled
						? "h-12 max-w-4xl rounded-2xl border border-white/10 bg-black/80 px-5 backdrop-blur-xl shadow-2xl shadow-black/40"
						: "h-14 max-w-7xl border-b border-transparent bg-black/20 backdrop-blur-sm px-4 md:px-10"
				)}
			>
				{/* Col 1 — Logo */}
				<div className="flex items-center">
					<Link
						href="/"
						className="rounded-lg px-1 py-1 transition-opacity hover:opacity-80"
						style={{ fontFamily: "var(--font-display)" }}
					>
						<span
							className={cn(
								"font-bold tracking-tight text-white leading-none transition-all duration-300",
								scrolled ? "text-[16px]" : "text-[18px]"
							)}
						>
							MedScribe
						</span>
					</Link>
				</div>

				{/* Col 2 — Nav links (desktop only) */}
				<div className="hidden items-center justify-center gap-0.5 md:flex">
					{navLinks.map((link) => (
						<Link
							key={link.label}
							href={link.href}
							className={cn(
								"rounded-md font-medium text-white/60 transition-colors hover:bg-white/[0.08] hover:text-white",
								scrolled ? "px-3 py-1.5 text-[13px]" : "px-3.5 py-2 text-sm"
							)}
						>
							{link.label}
						</Link>
					))}
				</div>

				{/* Col 3 — right side */}
				<div className="flex items-center justify-end gap-2.5">

					{/* Clerk UserButton — visible on ALL screen sizes when signed in */}
					{isLoaded && isSignedIn && (
						<UserButton
							afterSignOutUrl="/"
							appearance={{
								elements: {
									avatarBox: "w-8 h-8",
								},
							}}
						/>
					)}

					{/* Desktop only: "Get started" when NOT signed in */}
					{isLoaded && !isSignedIn && (
						<Link
							href="/choose-role"
							className={cn(
								"hidden md:inline-flex rounded-full bg-white font-semibold text-black transition-all hover:bg-white/90 active:scale-[0.97]",
								scrolled ? "px-4 py-1.5 text-[13px]" : "px-5 py-2 text-sm"
							)}
						>
							Get started
						</Link>
					)}

					{/* Hamburger — mobile only */}
					<MobileNav isSignedIn={isLoaded && isSignedIn} />
				</div>
			</nav>
		</header>
	);
}
