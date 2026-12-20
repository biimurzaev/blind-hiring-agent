import { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BlindProof — Blind Micro-Task Internship & Hiring Agent",
  description:
    "Resumes are broken by AI spam and pedigree bias. Test real 30-minute work, catch ChatGPT fakers with a 90-second live Voice Defense Agent, and give every applicant actionable mentor feedback.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#fafaf8] text-slate-900">
        <Suspense fallback={<div className="h-16 border-b border-slate-200 bg-white" />}>
          <Navbar />
        </Suspense>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-slate-200 bg-white py-6 mt-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <p>
              <strong className="text-slate-800">BlindProof</strong> — Meritocratic Blind Micro-Task Hiring Agent. Standardized non-commercial sandboxes (zero unpaid spec work).
            </p>
            <p>Built for Dubai Create AI Agents Championship &amp; Learning Planet Youth Design Challenge</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
