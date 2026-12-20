"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck, LayoutGrid, Wrench, HelpCircle, Briefcase, LogIn } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

export function Navbar() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useLanguage();
  const [signedInCompany, setSignedInCompany] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (active && data?.user?.companyName) {
          setSignedInCompany(data.user.companyName);
        } else if (active) {
          setSignedInCompany(null);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 gap-2">
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-emerald-400 shadow-xs group-hover:bg-slate-800 transition-colors duration-150">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <span className="block text-sm font-bold tracking-tight text-slate-900">
              {t.brandName}
            </span>
            <span className="hidden sm:block text-[11px] font-medium text-slate-500">
              {t.brandTagline}
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-1.5 sm:gap-2.5">
          <Link
            href="/#how-it-works"
            className="hidden md:inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-[background-color,color] duration-150"
          >
            <HelpCircle className="h-4 w-4" />
            <span>{t.nav.howItWorks}</span>
          </Link>

          <Link
            href="/#tasks"
            className={`hidden sm:inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.98] ${
              pathname?.startsWith("/workspace")
                ? "bg-slate-100 text-slate-900"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
            <span>{t.nav.practiceTasks}</span>
          </Link>

          {/* Language Switcher EN | RU */}
          <div
            className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs font-bold"
            role="group"
            aria-label="Language switcher"
          >
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={`min-h-[32px] rounded-lg px-2.5 transition-colors duration-150 ${
                locale === "en"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLocale("ru")}
              className={`min-h-[32px] rounded-lg px-2.5 transition-colors duration-150 ${
                locale === "ru"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              RU
            </button>
          </div>

          {signedInCompany ? (
            <Link
              href="/my-roles"
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                pathname === "/my-roles"
                  ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Briefcase className="h-3.5 w-3.5 text-emerald-600" />
              <span className="hidden sm:inline">
                {locale === "ru" ? "Мои вакансии" : "My Roles"}
              </span>
            </Link>
          ) : (
            <Link
              href="/login"
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                pathname === "/login"
                  ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <LogIn className="h-3.5 w-3.5 text-slate-600" />
              <span className="hidden sm:inline">
                {locale === "ru" ? "Войти" : "Login"}
              </span>
            </Link>
          )}

          <Link
            href="/builder"
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold transition-[background-color,box-shadow,transform] duration-150 ease-out active:scale-[0.98] shadow-xs ${
              pathname === "/builder"
                ? "bg-emerald-700 text-white"
                : "bg-slate-900 text-white hover:bg-slate-800"
            }`}
          >
            <Wrench className="h-3.5 w-3.5 text-emerald-400" />
            <span>{t.nav.forHiring}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
