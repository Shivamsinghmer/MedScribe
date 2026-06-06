import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { Barlow_Semi_Condensed, Instrument_Serif } from "next/font/google";

const barlow = Barlow_Semi_Condensed({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
  variable: "--font-barlow",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

export const metadata = {
  title: "MedScribe — Voice AI Medical Scribe",
  description: "Your voice. Instant clinical notes. Built for India's doctors.",
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider
      signInForceRedirectUrl="/api/auth/setup"
      signUpForceRedirectUrl="/api/auth/setup"
    >
      <html lang="en" className={`dark ${barlow.variable} ${instrumentSerif.variable}`}>
        <head />
        <body className="min-h-screen antialiased">{children}</body>
      </html>
    </ClerkProvider>
  );
}
