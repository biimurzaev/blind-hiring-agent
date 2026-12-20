"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck, Sparkles, LayoutGrid, Wrench } from "lucide-react";

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-emerald-400 shadow-xs group-hover:bg-slate-800 transition-colors duration-150">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <span className="block text-sm font-bold tracking-tight text-slate-900">
              BlindProof
            </span>
            <span className="block text-[11px] font-medium text-slate-500">
              Blind Micro-Task Hiring Agent
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/builder"
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.98] ${
              pathname === "/builder"
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Wrench className="h-4 w-4 text-emerald-600" />
            <span className="hidden sm:inline">Build Hiring Task</span>
            <span className="sm:hidden">Builder</span>
          </Link>

          <Link
            href="/#tasks"
            className={`hidden sm:inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.98] ${
              pathname?.startsWith("/workspace")
                ? "bg-slate-100 text-slate-900"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
            Sandbox Tasks
          </Link>

          <Link
            href="/demo"
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition-[background-color,box-shadow,transform] duration-150 ease-out active:scale-[0.98] shadow-xs ${
              pathname === "/demo"
                ? "bg-emerald-700 text-white"
                : "bg-slate-900 text-white hover:bg-slate-800"
            }`}
          >
            <Sparkles className="h-4 w-4 text-emerald-400" />
            <span>1-Click Judge Demo</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
