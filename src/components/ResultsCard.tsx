"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Copy,
  Check,
  ExternalLink,
  BookOpen,
  Sparkles,
  Lock,
} from "lucide-react";
import { EvaluationResult } from "@/lib/types";

interface ResultsCardProps {
  result: EvaluationResult;
  hideShareActions?: boolean;
  viewerRole?: "recruiter" | "applicant";
}

export function ResultsCard({
  result,
  hideShareActions = false,
  viewerRole = "recruiter",
}: ResultsCardProps) {
  const [copied, setCopied] = useState(false);
  const isApplicantView = viewerRole === "applicant";

  const verifiedUrl =
    typeof window !== "undefined" && result.verifiedToken
      ? `${window.location.origin}/verify?token=${encodeURIComponent(result.verifiedToken)}`
      : result.verifiedToken
        ? `/verify?token=${encodeURIComponent(result.verifiedToken)}`
        : null;

  const handleCopy = async () => {
    if (!verifiedUrl) return;
    try {
      await navigator.clipboard.writeText(verifiedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored
    }
  };

  const verdictStyle =
    result.authorship.verdict === "Verified Human Author"
      ? {
          badge: "bg-emerald-50 text-emerald-800 border-emerald-200",
          bar: "bg-emerald-600",
          Icon: ShieldCheck,
        }
      : result.authorship.verdict === "High AI-Copy Risk"
        ? {
            badge: "bg-rose-50 text-rose-800 border-rose-200",
            bar: "bg-rose-600",
            Icon: ShieldAlert,
          }
        : {
            badge: "bg-amber-50 text-amber-800 border-amber-200",
            bar: "bg-amber-500",
            Icon: AlertTriangle,
          };

  const VerdictIcon = verdictStyle.Icon;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-mono font-semibold text-slate-700">
                <Lock className="h-3 w-3" /> {result.candidateAlias}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                {result.piiRedactionCount} PII items scrubbed
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                <Sparkles className="h-3 w-3 text-emerald-600" />
                {result.usedLiveGemini ? "Analyzed by Gemini 3.5 Flash-Lite" : "Local Analysis"}
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">{result.taskTitle}</h2>
          </div>

          {!isApplicantView && (
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Blind Merit Score
                </p>
                <p className="text-3xl font-extrabold text-slate-900 tabular-nums">
                  {result.overallScore}
                  <span className="text-base font-medium text-slate-400">/100</span>
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Recruiter View: Authorship Confidence + Defense Summary | Applicant View: Constructive Summary + Proof Link */}
        {isApplicantView ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Thinking &amp; Defense Reflection
              </p>
              <p className="text-sm text-slate-700 leading-relaxed">{result.defenseSummary}</p>
            </div>

            {!hideShareActions && result.verifiedToken && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-semibold text-slate-800">
                  Shareable Tamper-Evident Proof Link (CV / LinkedIn / hh.kg)
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "Copied Proof Link!" : "Copy Proof Link"}
                  </button>
                  <Link
                    href={`/verify?token=${encodeURIComponent(result.verifiedToken)}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    View Proof <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Authorship Confidence
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${verdictStyle.badge}`}
                >
                  <VerdictIcon className="h-3.5 w-3.5" />
                  {result.authorship.verdict}
                </span>
              </div>

              <div className="flex items-baseline gap-2 mb-2 tabular-nums">
                <span className="text-2xl font-extrabold text-slate-900">
                  {result.authorship.score}%
                </span>
                <span className="text-xs text-slate-500">
                  (Paste ratio: {Math.round(result.authorship.pasteRatio * 100)}%)
                </span>
              </div>

              <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden mb-3">
                <div
                  className={`h-full rounded-full transition-[width] duration-300 ease-out ${verdictStyle.bar}`}
                  style={{ width: `${result.authorship.score}%` }}
                />
              </div>

              <ul className="space-y-1">
                {result.authorship.signals.map((sig, i) => (
                  <li key={i} className="text-xs text-slate-600 flex items-start gap-1.5">
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-slate-400 shrink-0" />
                    <span>{sig}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Defense Agent Summary
              </p>
              <p className="text-sm text-slate-700 leading-relaxed">{result.defenseSummary}</p>

              {!hideShareActions && result.verifiedToken && (
                <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
                  <p className="text-xs font-semibold text-slate-800">
                    Shareable Tamper-Evident CV Link (Paste into LinkedIn / CV / hh.kg)
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
                    >
                      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copied ? "Copied Verified Link!" : "Copy Verified Blind Defense Link"}
                    </button>
                    <Link
                      href={`/verify?token=${encodeURIComponent(result.verifiedToken)}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      Open Public Proof <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Rubric Breakdown */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-slate-900">
            Rubric-Anchored Blind Evaluation
          </h3>
          <span className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2.5 py-0.5">
            Logic Graded · Non-Native Fair
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {result.rubricScores.map((item) => (
            <div
              key={item.criterionId}
              className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-sm font-semibold text-slate-900">{item.label}</span>
                <span className="text-sm font-bold text-slate-900">
                  {item.score}/{item.maxScore}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden mb-2">
                <div
                  className="h-full rounded-full bg-slate-900"
                  style={{ width: `${(item.score / item.maxScore) * 100}%` }}
                />
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{item.rationale}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Mandatory Mentor Learning Feedback (For EVERY Candidate) */}
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-6">
        <div className="flex items-center gap-2 mb-3">
          <BookOpen className="h-5 w-5 text-emerald-700" />
          <h3 className="text-base font-bold text-slate-900">
            Mentor Learning Feedback (Guaranteed for Every Applicant)
          </h3>
        </div>
        <p className="text-xs text-slate-600 mb-4">{result.learningFeedback.encouragementNote}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="rounded-xl bg-white border border-emerald-100 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-2">
              What You Did Well
            </p>
            <ul className="space-y-1.5 text-sm text-slate-700">
              {result.learningFeedback.strengths.map((s, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-emerald-600 font-bold">✓</span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl bg-white border border-amber-100 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-800 mb-2">
              How to Level Up Next
            </p>
            <ul className="space-y-1.5 text-sm text-slate-700">
              {result.learningFeedback.improvements.map((imp, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-amber-600 font-bold">→</span>
                  <span>{imp}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
            5-Minute Practice Drill
          </p>
          <p className="text-sm text-slate-800">{result.learningFeedback.nextPracticeExercise}</p>
        </div>
      </div>
    </div>
  );
}
