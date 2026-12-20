"use client";

import Link from "next/link";
import {
  ShieldCheck,
  Clock,
  ArrowRight,
  Briefcase,
  UserCheck,
  Wrench,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { getFeaturedTasks } from "@/lib/tasks-ru";

export default function HomePage() {
  const { locale, t } = useLanguage();
  const featuredTasks = getFeaturedTasks(locale);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-14 space-y-16">
      {/* Clean Real-World MVP Hero */}
      <section className="rounded-3xl border border-slate-200/90 bg-white p-7 sm:p-12 card-elevated animate-surface-enter">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 mb-5">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{t.hero.badge}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12] text-balance">
            {t.hero.title}
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed text-pretty">
            {t.hero.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              href="/builder"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition-[background-color,box-shadow,transform] duration-150 ease-out active:scale-[0.98] shadow-sm"
            >
              <Wrench className="h-4 w-4 text-emerald-400" />
              <span>{t.hero.ctaHiring}</span>
            </Link>

            <a
              href="#tasks"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-[background-color,border-color,transform] duration-150 ease-out active:scale-[0.98]"
            >
              <span>{t.hero.ctaApplicant}</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Built-in Quick Training Guide for Hiring Managers & Applicants */}
      <section id="how-it-works" className="space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
            {t.howItWorks.eyebrow}
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 text-balance">
            {t.howItWorks.title}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* For Hiring Managers */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-7 card-elevated space-y-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-emerald-400">
                <Briefcase className="h-4 w-4" />
              </span>
              <h3 className="text-lg font-bold text-slate-900">{t.howItWorks.hiringTitle}</h3>
            </div>
            <div className="space-y-4">
              {t.howItWorks.hiringSteps.map((step) => (
                <div
                  key={step.title}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-4"
                >
                  <p className="text-sm font-bold text-slate-900">{step.title}</p>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed text-pretty">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* For Job Seekers */}
          <div className="rounded-2xl border border-emerald-200/80 bg-white p-6 sm:p-7 card-elevated space-y-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <UserCheck className="h-4 w-4" />
              </span>
              <h3 className="text-lg font-bold text-slate-900">{t.howItWorks.applicantTitle}</h3>
            </div>
            <div className="space-y-4">
              {t.howItWorks.applicantSteps.map((step) => (
                <div
                  key={step.title}
                  className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4"
                >
                  <p className="text-sm font-bold text-slate-900">{step.title}</p>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed text-pretty">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Focused 4 Hands-On Practice Roles */}
      <section id="tasks" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
              {t.tasksSection.eyebrow}
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 text-balance">
              {t.tasksSection.title}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 max-w-2xl text-pretty">
              {t.tasksSection.subtitle}
            </p>
          </div>

          <Link
            href="/builder"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50/70 px-4 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100/80 transition-colors shrink-0"
          >
            {t.tasksSection.customCta}
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {featuredTasks.map((task) => (
            <div
              key={task.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 card-elevated hover:border-slate-300 hover:-translate-y-0.5 transition-[border-color,box-shadow,transform] duration-150 ease-out"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    {task.role}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 tabular-nums">
                    <Clock className="h-3.5 w-3.5" />
                    {task.durationMinutes} {t.tasksSection.minSuffix}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900 leading-snug text-balance">
                  {task.title}
                </h3>

                <p className="mt-3 text-sm text-slate-600 line-clamp-3 leading-relaxed text-pretty">
                  {task.scenario}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="text-[11px] font-medium text-slate-500">
                  {t.tasksSection.rubricNote}
                </span>
                <Link
                  href={`/workspace/${task.id}`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-[background-color,transform] duration-150 ease-out active:scale-[0.98]"
                >
                  {t.tasksSection.startBtn} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
