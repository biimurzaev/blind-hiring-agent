"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, Loader2, AlertTriangle, LogIn, UserPlus } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

export default function LoginPage() {
  const router = useRouter();
  const { locale } = useLanguage();
  const isRu = locale === "ru";

  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login" ? { email, password } : { email, companyName, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Authentication failed.");
      }

      router.push("/my-roles");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 sm:px-6 py-12 space-y-6">
      <div className="text-center space-y-2">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-emerald-400 shadow-sm mx-auto">
          <ShieldCheck className="h-6 w-6" />
        </span>
        <h1 className="text-2xl font-extrabold text-slate-900 text-balance">
          {mode === "login"
            ? isRu
              ? "Вход для компаний и рекрутеров"
              : "Hiring Manager Sign In"
            : isRu
              ? "Создать кабинет компании"
              : "Create Hiring Manager Account"}
        </h1>
        <p className="text-xs text-slate-600 text-pretty">
          {isRu
            ? "Соискателям аккаунт не нужен — они просто открывают вашу ссылку на тест. Кабинет нужен только для управления вашими вакансиями."
            : "Job seekers never need an account — they just open your screening link. Sign in here to manage all your hiring roles and blind shortlists in one place."}
        </p>
      </div>

      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 card-elevated space-y-5">
        <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`min-h-[36px] rounded-lg transition-colors ${
              mode === "login" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"
            }`}
          >
            {isRu ? "Войти" : "Sign In"}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`min-h-[36px] rounded-lg transition-colors ${
              mode === "register" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"
            }`}
          >
            {isRu ? "Регистрация" : "Create Account"}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {isRu ? "Название компании / команды" : "Company or Team Name"}
              </label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder={isRu ? "Например, Nomad Studio" : "e.g., Nomad Studio"}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              {isRu ? "Рабочая почта (Email)" : "Work Email"}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="founder@company.com"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              {isRu ? "Пароль (минимум 6 символов)" : "Password (min 6 characters)"}
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition-[background-color,transform] duration-150 ease-out active:scale-[0.98]"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : mode === "login" ? (
              <LogIn className="h-4 w-4 text-emerald-400" />
            ) : (
              <UserPlus className="h-4 w-4 text-emerald-400" />
            )}
            <span>
              {mode === "login"
                ? isRu
                  ? "Войти в кабинет"
                  : "Sign In to My Roles"
                : isRu
                  ? "Создать бесплатный кабинет"
                  : "Create Free Account"}
            </span>
          </button>
        </form>
      </div>

      <p className="text-center text-xs text-slate-500">
        <Link href="/builder" className="underline hover:text-slate-800">
          {isRu
            ? "Или создать быстрый тест без регистрации →"
            : "Or build a quick 1-off test without an account →"}
        </Link>
      </p>
    </div>
  );
}
