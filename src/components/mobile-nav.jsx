"use client";
import Link from "next/link";
import { cn } from "@/lib/utils";
import React from "react";
import { Portal, PortalBackdrop } from "@/components/portal";
import { navLinks } from "@/components/header";
import { XIcon, MenuIcon } from "lucide-react";

export function MobileNav({ isSignedIn }) {
	const [open, setOpen] = React.useState(false);
	const close = () => setOpen(false);

	return (
		<div className="md:hidden">
			{/* Hamburger / X toggle */}
			<button
				aria-controls="mobile-menu"
				aria-expanded={open}
				aria-label="Toggle menu"
				onClick={() => setOpen((v) => !v)}
				className="flex h-9 w-9 items-center justify-center rounded-lg text-white/70 transition-colors hover:bg-white/[0.08] hover:text-white"
			>
				{open ? <XIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
			</button>

			{open && (
				<Portal className="top-14" id="mobile-menu">
					<PortalBackdrop onClick={close} />
					<div
						className={cn(
							"data-[slot=open]:zoom-in-97 ease-out data-[slot=open]:animate-in",
							"size-full p-4"
						)}
						data-slot={open ? "open" : "closed"}
					>
						{/* Nav links */}
						<div className="grid gap-y-0.5">
							{navLinks.map((link) => (
								<Link
									key={link.label}
									href={link.href}
									onClick={close}
									className="rounded-lg px-3.5 py-3 text-[15px] font-medium text-white/70 transition-colors hover:bg-white/[0.08] hover:text-white"
								>
									{link.label}
								</Link>
							))}
						</div>

						{/* CTA — only when not signed in */}
						{!isSignedIn && (
							<div className="mt-6 flex flex-col gap-2 border-t border-white/10 pt-6">
								<Link
									href="/choose-role"
									onClick={close}
									className="w-full rounded-lg bg-white px-4 py-3 text-center text-sm font-semibold text-black transition-colors hover:bg-white/90"
								>
									Get started — it&apos;s free
								</Link>
								<Link
									href="/sign-in"
									onClick={close}
									className="w-full rounded-lg border border-white/15 px-4 py-3 text-center text-sm font-semibold text-white/70 transition-colors hover:bg-white/[0.06] hover:text-white"
								>
									Sign in
								</Link>
							</div>
						)}

						{/* When signed in — UserButton in the nav handles profile/sign-out */}
						{isSignedIn && (
							<p className="mt-6 border-t border-white/10 pt-5 px-3.5 text-xs text-white/30">
								Tap your avatar in the top bar to manage your account or sign out.
							</p>
						)}
					</div>
				</Portal>
			)}
		</div>
	);
}
