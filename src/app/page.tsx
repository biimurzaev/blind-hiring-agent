import Link from "next/link";
import {
  Sparkles,
  ShieldCheck,
  Mic,
  EyeOff,
  BookOpen,
  Clock,
  ArrowRight,
  CheckCircle2,
  Building2,
} from "lucide-react";
import { SANDBOX_TASKS } from "@/lib/tasks";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-14 space-y-16">
      {/* Hero Section */}
      <section className="rounded-3xl border border-slate-200/90 bg-white p-7 sm:p-12 card-elevated animate-surface-enter">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 mb-5">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Zero Pedigree Bias · Zero Free Labor · Anti-ChatGPT Live Voice Defense</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12] text-balance">
            Resumes are dead. Hire by verified 30-minute work — not connections or AI spam.
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed text-pretty">
            Graduates complete standardized, non-commercial micro-tasks and defend their exact
            decisions in a <strong className="text-slate-900">90-second timed voice interrogation</strong>.
            ChatGPT fakers get caught live, real thinkers earn a tamper-evident{" "}
            <strong className="text-slate-900">Verified Blind Defense Link</strong> for their CV,
            and every applicant receives structured mentor feedback.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              href="/demo"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition-[background-color,box-shadow,transform] duration-150 ease-out active:scale-[0.98] shadow-sm"
            >
              <Sparkles className="h-4 w-4 text-emerald-400" />
              <span>Launch 1-Click Judge Demo (&lt;60s)</span>
            </Link>

            <Link
              href="/builder"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50/70 px-6 py-3 text-sm font-semibold text-emerald-950 hover:bg-emerald-100/80 transition-[background-color,border-color,transform] duration-150 ease-out active:scale-[0.98]"
            >
              <span>Create Custom Hiring Link</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <a
              href="#tasks"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-[background-color,border-color,transform] duration-150 ease-out active:scale-[0.98]"
            >
              <span>Browse {SANDBOX_TASKS.length} Sandboxes</span>
            </a>
          </div>
        </div>

        {/* 4-Step Multi-Agent Architecture Strip */}
        <div className="mt-10 pt-8 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm mb-1.5">
              <EyeOff className="h-4 w-4 text-emerald-600" />
              <span>1. PII Stripper Agent</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Deterministically scrubs names, universities, emails, phones, LinkedIn/hh.kg URLs, and
              age/gender cues before anyone scores.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm mb-1.5">
              <Mic className="h-4 w-4 text-emerald-600" />
              <span>2. 90s Voice Defense Agent</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Inspects the candidate&apos;s exact numbers and runs a timed live oral defense (with
              timed-typing fallback) to expose copy-pasted AI slop.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm mb-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>3. Blind Rubric Ranker</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Combines paste/tab telemetry + defense consistency into an Authorship Confidence Score
              and grades logic over native-English polish.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm mb-1.5">
              <BookOpen className="h-4 w-4 text-emerald-600" />
              <span>4. Mentor Feedback Agent</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Delivers a 3-point skill breakdown + 5-min drill to every candidate (even rejected
              ones) plus a tamper-evident CV proof link.
            </p>
          </div>
        </div>
      </section>

      {/* Solo-First Wedge: 5 Pre-Loaded Sandbox Tasks */}
      <section id="tasks" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
              Solo-First Wedge · No Cold-Start Job Board
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 text-balance">
              {SANDBOX_TASKS.length} Pre-Loaded Non-Commercial Sandbox Tasks
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 max-w-2xl text-pretty">
              Any graduate can complete a task today and paste their{" "}
              <strong className="text-slate-800">Verified Blind Defense Link</strong> straight onto
              their CV, LinkedIn, or hh.kg. Companies paste any task link directly into their
              existing job posts.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600 shrink-0">
            <Building2 className="h-4 w-4 text-slate-800" />
            <span>
              <strong className="text-slate-900">B2B SaaS Screening Link</strong> — drop into any
              job post
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {SANDBOX_TASKS.map((task) => (
            <div
              key={task.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 card-elevated hover:border-slate-300 hover:-translate-y-0.5 transition-[border-color,box-shadow,transform] duration-150 ease-out"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    {task.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 tabular-nums">
                    <Clock className="h-3.5 w-3.5" />
                    {task.durationMinutes} min
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900 leading-snug">{task.title}</h3>
                <p className="text-xs font-medium text-emerald-700 mt-0.5">{task.role}</p>

                <p className="mt-3 text-sm text-slate-600 line-clamp-3 leading-relaxed">
                  {task.scenario}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="text-[11px] font-medium text-slate-500">
                  4-point blind rubric
                </span>
                <Link
                  href={`/workspace/${task.id}`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-[background-color,transform] duration-150 ease-out active:scale-[0.98]"
                >
                  Start Sandbox <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
