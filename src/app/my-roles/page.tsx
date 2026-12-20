"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Wrench,
  Copy,
  Check,
  ExternalLink,
  LogOut,
  Users,
  ShieldCheck,
  Briefcase,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

interface RecruiterUser {
  id: string;
  email: string;
  companyName: string;
}

interface OwnedRole {
  id: string;
  roleTitle: string;
  companyLabel: string;
  deliverableFormat: string;
  dashboardKey: string;
  submissionCount: number;
  verifiedCount: number;
  createdAt: string;
}

export default function MyRolesPage() {
  const router = useRouter();
  const { locale } = useLanguage();
  const isRu = locale === "ru";

  const [user, setUser] = useState<RecruiterUser | null>(null);
  const [roles, setRoles] = useState<OwnedRole[]>([]);
  const [storageMode, setStorageMode] = useState<"supabase" | "local">("local");
  const [loading, setLoading] = useState(true);
  const [copiedRoleId, setCopiedRoleId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (!active) return;
        if (!data.user) {
          router.replace("/login");
          return;
        }
        setUser(data.user);
        setRoles(data.roles || []);
        setStorageMode(data.storageMode || "local");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [router]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  const handleCopyApplyLink = async (roleId: string) => {
    if (typeof window === "undefined") return;
    await navigator.clipboard.writeText(`${window.location.origin}/apply/${roleId}`);
    setCopiedRoleId(roleId);
    setTimeout(() => setCopiedRoleId(null), 2000);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-slate-500">
        {isRu ? "Загружаем ваши вакансии..." : "Loading your hiring roles..."}
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 space-y-8">
      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 card-elevated flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
              <Briefcase className="h-3 w-3" /> {user.companyName}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
              {storageMode === "supabase" ? "Supabase DB" : "Local Dev DB"}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {isRu ? "Мои вакансии и слепые отборы" : "My Hiring Roles"}
          </h1>
          <p className="text-xs text-slate-500 mt-1">{user.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/builder"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-[background-color,transform] duration-150 active:scale-[0.98]"
          >
            <Wrench className="h-3.5 w-3.5 text-emerald-400" />
            <span>{isRu ? "Создать новый тест" : "New Screening Role"}</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{isRu ? "Выйти" : "Sign Out"}</span>
          </button>
        </div>
      </div>

      {roles.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-3">
          <h2 className="text-lg font-bold text-slate-900">
            {isRu ? "У вас пока нет созданных тестов" : "No Hiring Roles Yet"}
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            {isRu
              ? "Создайте первый 30-минутный слепой тест — он автоматически сохранится здесь вместе со всеми кандидатами."
              : "Create your first 30-minute blind screening link — it will automatically appear here with all incoming applicants."}
          </p>
          <div className="pt-2">
            <Link
              href="/builder"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <Wrench className="h-3.5 w-3.5" />
              {isRu ? "Создать первый тест" : "Create Your First Role"}
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {roles.map((role) => (
            <div
              key={role.id}
              className="rounded-2xl border border-slate-200/90 bg-white p-6 card-elevated flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-500">
                    {new Date(role.createdAt).toLocaleDateString()}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                    {role.deliverableFormat}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-slate-900">{role.roleTitle}</h2>

                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-600 tabular-nums">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                    <Users className="h-3.5 w-3.5 text-slate-500" />
                    {role.submissionCount} {isRu ? "откликов" : "applicants"}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {role.verifiedCount} {isRu ? "проверено" : "verified human"}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyApplyLink(role.id)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {copiedRoleId === role.id ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedRoleId === role.id
                    ? isRu
                      ? "Скопировано!"
                      : "Copied!"
                    : isRu
                      ? "Ссылка кандидатам"
                      : "Copy Apply Link"}
                </button>

                <Link
                  href={`/dashboard/${role.id}?key=${encodeURIComponent(role.dashboardKey)}`}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <span>{isRu ? "Открыть шортлист" : "Open Shortlist"}</span>
                  <ExternalLink className="h-3.5 w-3.5 text-emerald-400" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
