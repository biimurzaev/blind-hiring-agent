"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Lock,
  Unlock,
  ShieldCheck,
  ShieldAlert,
  Copy,
  Check,
  RefreshCw,
  EyeOff,
  Sparkles,
} from "lucide-react";
import { StoredSubmissionRecord } from "@/lib/types";
import { ResultsCard } from "@/components/ResultsCard";

interface DashboardRole {
  id: string;
  companyLabel: string;
  roleTitle: string;
  purpleStyle: string;
  dealbreakers: string;
}

type BlindSubmission = Omit<StoredSubmissionRecord, "lockedContact"> & {
  lockedContact: string | null;
};

function renderWithPasteHighlights(text: string, pastedSnippets?: string[]) {
  if (!pastedSnippets || pastedSnippets.length === 0) {
    return text;
  }

  // Find non-overlapping ranges of pasted snippets inside the sanitized submission
  const ranges: { start: number; end: number }[] = [];
  for (const rawSnippet of pastedSnippets) {
    const snippet = rawSnippet.trim();
    if (snippet.length < 12) continue;
    let searchFrom = 0;
    while (searchFrom < text.length) {
      const idx = text.indexOf(snippet, searchFrom);
      if (idx === -1) break;
      const end = idx + snippet.length;
      const overlaps = ranges.some((r) => idx < r.end && end > r.start);
      if (!overlaps) {
        ranges.push({ start: idx, end });
      }
      searchFrom = end;
    }
  }

  if (ranges.length === 0) return text;
  ranges.sort((a, b) => a.start - b.start);

  const nodes: React.ReactNode[] = [];
  let cursor = 0;
  ranges.forEach((range, i) => {
    if (range.start > cursor) {
      nodes.push(<span key={`t-${i}`}>{text.slice(cursor, range.start)}</span>);
    }
    nodes.push(
      <mark
        key={`p-${i}`}
        title="Pasted from clipboard"
        className="rounded bg-rose-100 px-1 py-0.5 text-rose-950 ring-1 ring-rose-300"
      >
        {text.slice(range.start, range.end)}
      </mark>
    );
    cursor = range.end;
  });
  if (cursor < text.length) {
    nodes.push(<span key="t-end">{text.slice(cursor)}</span>);
  }
  return nodes;
}

function RecruiterDashboardContent() {
  const params = useParams<{ roleId: string }>();
  const searchParams = useSearchParams();
  const roleId = params?.roleId || "";
  const dashboardKey = searchParams?.get("key") || "";

  const [role, setRole] = useState<DashboardRole | null>(null);
  const [submissions, setSubmissions] = useState<BlindSubmission[]>([]);
  const [storageMode, setStorageMode] = useState<"supabase" | "local">("local");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [revealingId, setRevealingId] = useState<string | null>(null);
  const [copiedCandidateLink, setCopiedCandidateLink] = useState(false);

  const loadDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = dashboardKey
        ? `mode=dashboard&key=${encodeURIComponent(dashboardKey)}`
        : "mode=dashboard";
      const res = await fetch(`/api/roles/${encodeURIComponent(roleId)}?${qs}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not load recruiter dashboard.");
      }
      setRole(data.role);
      setSubmissions(data.submissions || []);
      setStorageMode(data.storageMode || "local");
      if (data.submissions?.length && !selectedId) {
        setSelectedId(data.submissions[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (roleId) {
      loadDashboard();
    } else {
      setError("Missing role ID.");
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleId, dashboardKey]);

  const handleRevealContact = async (submissionId: string) => {
    setRevealingId(submissionId);
    try {
      const res = await fetch(`/api/roles/${encodeURIComponent(roleId)}/reveal`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dashboardKey, submissionId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not unlock contact.");

      setSubmissions((prev) =>
        prev.map((s) =>
          s.id === submissionId
            ? { ...s, contactRevealed: true, lockedContact: data.lockedContact }
            : s
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reveal failed.");
    } finally {
      setRevealingId(null);
    }
  };

  const copyCandidateLink = async () => {
    if (typeof window === "undefined") return;
    await navigator.clipboard.writeText(`${window.location.origin}/apply/${roleId}`);
    setCopiedCandidateLink(true);
    setTimeout(() => setCopiedCandidateLink(false), 2000);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-slate-500">
        Loading private blind shortlist...
      </div>
    );
  }

  if (error || !role) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <ShieldAlert className="h-10 w-10 text-rose-600 mx-auto" />
        <h1 className="text-xl font-bold text-slate-900">Recruiter Inbox Locked</h1>
        <p className="text-sm text-slate-600">{error || "Invalid dashboard link."}</p>
        <Link
          href="/builder"
          className="inline-flex items-center rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Create a New Screening Link
        </Link>
      </div>
    );
  }

  const selected = submissions.find((s) => s.id === selectedId) || submissions[0] || null;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-bold text-emerald-400">
              <Lock className="h-3 w-3" /> Private Recruiter Inbox
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
              {storageMode === "supabase" ? "Live Supabase DB" : "Local Dev DB"}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {role.roleTitle} — {role.companyLabel}
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            <strong className="text-slate-900">Purple Fit Target:</strong> {role.purpleStyle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={copyCandidateLink}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            {copiedCandidateLink ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copiedCandidateLink ? "Copied Apply Link!" : "Copy Candidate Link"}
          </button>

          <button
            type="button"
            onClick={loadDashboard}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>
      </div>

      {submissions.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-3">
          <Sparkles className="h-8 w-8 text-emerald-600 mx-auto" />
          <h2 className="text-lg font-bold text-slate-900">No Submissions Yet</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Share your Candidate Screening Link in your job post or Telegram group. As soon as
            someone completes the 30-min task and 90-second Voice Defense, they will appear ranked
            here anonymously.
          </p>
          <div className="pt-2">
            <Link
              href={`/apply/${roleId}`}
              className="inline-flex items-center rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              Test It Yourself as Candidate #1
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3">Rank</th>
                    <th className="px-5 py-3">Blind ID</th>
                    <th className="px-5 py-3">Merit</th>
                    <th className="px-5 py-3">Purple Fit</th>
                    <th className="px-5 py-3">Authorship</th>
                    <th className="px-5 py-3">Interview Invite</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {submissions.map((sub, idx) => (
                    <tr
                      key={sub.id}
                      onClick={() => setSelectedId(sub.id)}
                      className={`cursor-pointer ${
                        selected?.id === sub.id ? "bg-emerald-50/60" : "hover:bg-slate-50"
                      }`}
                    >
                      <td className="px-5 py-3.5 font-bold text-slate-900">#{idx + 1}</td>
                      <td className="px-5 py-3.5 font-mono font-semibold text-slate-900">
                        {sub.blindAlias}
                      </td>
                      <td className="px-5 py-3.5 font-bold text-slate-900">
                        {sub.overallScore}/100
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-emerald-800">
                        {sub.purpleFitScore}/4
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            sub.evaluation.authorship.verdict === "Verified Human Author"
                              ? "bg-emerald-50 text-emerald-800"
                              : "bg-rose-50 text-rose-800"
                          }`}
                        >
                          {sub.evaluation.authorship.verdict === "Verified Human Author" ? (
                            <ShieldCheck className="h-3 w-3" />
                          ) : (
                            <ShieldAlert className="h-3 w-3" />
                          )}
                          {sub.authorshipScore}%
                        </span>
                      </td>
                      <td
                        className="px-5 py-3.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {sub.contactRevealed && sub.lockedContact ? (
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-900">
                            <Unlock className="h-3.5 w-3.5" />
                            {sub.lockedContact}
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={revealingId === sub.id}
                            onClick={() => handleRevealContact(sub.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                          >
                            <Lock className="h-3 w-3 text-emerald-400" />
                            {revealingId === sub.id ? "Unlocking..." : "Reveal Contact & Invite"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {selected && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <EyeOff className="h-4 w-4 text-emerald-600" />
                  Inspecting {selected.blindAlias} — Scrubbed Submission &amp; Voice Defense
                </h2>

                {selected.visualDataUrl && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Attached Visual Sample ({selected.visualFileName || "Image"})
                    </p>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selected.visualDataUrl}
                      alt="Submitted visual sample"
                      className="max-h-72 rounded-xl border border-slate-200 object-contain bg-slate-50"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                        PII-Stripped Submission
                      </p>
                      {selected.evaluation.pastedSnippets &&
                        selected.evaluation.pastedSnippets.length > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 border border-rose-200 px-2.5 py-0.5 text-[11px] font-bold text-rose-800">
                            Red highlight = Copy-pasted ({selected.evaluation.pastedSnippets.length} block
                            {selected.evaluation.pastedSnippets.length > 1 ? "s" : ""})
                          </span>
                        )}
                    </div>
                    <pre className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-800 max-h-64 overflow-y-auto leading-relaxed">
                      {renderWithPasteHighlights(
                        selected.sanitizedSubmission,
                        selected.evaluation.pastedSnippets
                      )}
                    </pre>
                  </div>

                  <div className="space-y-2.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      90-Second Timed Defense Answers
                    </p>
                    {selected.defenseAnswers.map((a, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-1"
                      >
                        <p className="font-semibold text-slate-900">
                          Q{i + 1}: {a.question}
                        </p>
                        <p className="text-slate-700 italic">
                          &ldquo;{a.transcript}&rdquo; ({a.responseSeconds}s · {a.inputMode})
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <ResultsCard result={selected.evaluation} />
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function RecruiterDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-slate-500">
          Loading private blind shortlist...
        </div>
      }
    >
      <RecruiterDashboardContent />
    </Suspense>
  );
}
