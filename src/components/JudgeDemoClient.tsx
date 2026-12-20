"use client";

import { useState } from "react";
import {
  Play,
  ShieldCheck,
  ShieldAlert,
  EyeOff,
  Mic,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  BookOpen,
} from "lucide-react";
import { JUDGE_DEMO_CANDIDATES } from "@/lib/demo-data";
import { stripPii } from "@/lib/pii-stripper";
import { DemoCandidate } from "@/lib/types";
import { ResultsCard } from "./ResultsCard";

const PIPELINE_STEPS = [
  "Step 1/4 — Stripping names, universities (Harvard, AUCA, KNU), emails & hh.kg links...",
  "Step 2/4 — Running 90-second Timed Voice Defense across all 5 submissions...",
  "Step 3/4 — Catching Hidden ChatGPT Faker (Blind-03: 94% paste + collapsed under 30s clock)...",
  "Step 4/4 — Ranking Top-5 Blind Shortlist & generating Mentor Feedback for every applicant...",
];

export function JudgeDemoClient() {
  const [stage, setStage] = useState<"idle" | "running" | "complete">("idle");
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string>("cand-1");

  const rankedCandidates = [...JUDGE_DEMO_CANDIDATES].sort(
    (a, b) => b.evaluation.overallScore - a.evaluation.overallScore
  );

  const realWinner = JUDGE_DEMO_CANDIDATES.find((c) => c.id === "cand-1")!;
  const caughtFaker = JUDGE_DEMO_CANDIDATES.find((c) => c.isHiddenFaker)!;
  const selectedCandidate: DemoCandidate =
    rankedCandidates.find((c) => c.id === selectedId) || rankedCandidates[0];

  const handleRunDemo = () => {
    setStage("running");
    setStepIndex(0);

    setTimeout(() => setStepIndex(1), 650);
    setTimeout(() => setStepIndex(2), 1350);
    setTimeout(() => setStepIndex(3), 2100);
    setTimeout(() => {
      setStage("complete");
      setSelectedId("cand-3"); // Highlight the caught faker first for instant "Aha!"
    }, 2800);
  };

  return (
    <div className="space-y-8">
      {/* Top Control Header */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800 mb-3">
              <Sparkles className="h-3.5 w-3.5" />
              <span>1-Click B2B Judge Demo Mode · &lt;60 Second &ldquo;Aha!&rdquo; Walkthrough</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 text-balance">
              SME Internship Screening: Junior Marketing Campaign Rescue
            </h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed text-pretty">
              Pre-loaded with <strong className="text-slate-900">5 real-style submissions</strong>{" "}
              (including <strong className="text-rose-700">1 hidden ChatGPT faker</strong> with an
              elite university CV). Click once to watch our 4-agent pipeline strip all PII, grill
              each applicant live, catch the faker, and generate the Top-5 Blind Shortlist +
              mandatory learning feedback.
            </p>
          </div>

          <div className="shrink-0">
            {stage === "idle" && (
              <button
                type="button"
                onClick={handleRunDemo}
                className="inline-flex min-h-[48px] items-center gap-2.5 rounded-2xl bg-slate-900 px-7 py-3.5 text-sm font-bold text-white hover:bg-slate-800 transition-[background-color,box-shadow,transform] duration-150 ease-out active:scale-[0.98] shadow-md"
              >
                <Play className="h-4 w-4 translate-x-[1px] text-emerald-400 fill-emerald-400" />
                <span>Run Defense Agent &amp; Rank Top 5</span>
              </button>
            )}

            {stage === "complete" && (
              <button
                type="button"
                onClick={() => {
                  setStage("idle");
                  setStepIndex(0);
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Replay Demo
              </button>
            )}
          </div>
        </div>

        {/* Live Animated Pipeline Progress */}
        {stage === "running" && (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-950 p-5 text-white space-y-3">
            <div className="flex items-center justify-between text-xs text-emerald-400 font-mono">
              <span>AGENT PIPELINE EXECUTING...</span>
              <span>{Math.round(((stepIndex + 1) / PIPELINE_STEPS.length) * 100)}%</span>
            </div>
            <div className="space-y-2">
              {PIPELINE_STEPS.map((label, idx) => (
                <div
                  key={label}
                  className={`flex items-center gap-2.5 text-sm transition-opacity ${
                    idx <= stepIndex ? "opacity-100" : "opacity-30"
                  }`}
                >
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${
                      idx < stepIndex
                        ? "text-emerald-400"
                        : idx === stepIndex
                          ? "text-amber-400 animate-pulse"
                          : "text-slate-600"
                    }`}
                  />
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Idle Preview: Show the 5 Raw Unscreened Submissions */}
      {stage === "idle" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Incoming Queue: 5 Unscreened Applications (1 Hidden ChatGPT Faker Inside)
            </h2>
            <span className="text-xs font-medium text-slate-500">
              Click &ldquo;Run Defense Agent&rdquo; above to unmask the faker
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {JUDGE_DEMO_CANDIDATES.map((cand) => (
              <div
                key={cand.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2"
              >
                <p className="text-xs font-mono font-bold text-slate-900">{cand.blindAlias}</p>
                <p className="text-[11px] text-slate-600 line-clamp-4">
                  {cand.rawSubmissionWithPii}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Complete State: Side-by-Side Catch the Faker + Ranked Top 5 + Inspector */}
      {stage === "complete" && (
        <>
          {/* Instant "Aha!" Banner: Real Thinker vs Caught Faker */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Real Thinker Card */}
            <div className="rounded-2xl border-2 border-emerald-200 bg-white p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  #1 Blind Rank · {realWinner.blindAlias} (Verified Human)
                </span>
                <span className="text-sm font-extrabold text-emerald-700">
                  96% Authorship · 94/100 Merit
                </span>
              </div>
              <p className="text-xs text-slate-600">
                <strong className="text-slate-900">PII Scrubbed:</strong> Name, Kyrgyz National
                University, phone, email &amp; hh.kg URL hidden. Minor non-native English phrasing
                ignored.
              </p>
              <div className="rounded-xl bg-emerald-50/70 border border-emerald-100 p-3.5 space-y-2 text-xs">
                <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                  <Mic className="h-3.5 w-3.5 text-emerald-700" />
                  Defense Q: &ldquo;{realWinner.defenseTranscripts[0].question}&rdquo;
                </p>
                <p className="text-slate-700 italic">
                  &ldquo;{realWinner.defenseTranscripts[0].answer}&rdquo; (17s)
                </p>
                <p className="font-semibold text-emerald-800">
                  ✓ {realWinner.defenseTranscripts[0].agentNote}
                </p>
              </div>
            </div>

            {/* Caught ChatGPT Faker Card */}
            <div className="rounded-2xl border-2 border-rose-200 bg-white p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-900">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  CAUGHT FAKER · {caughtFaker.blindAlias} (High AI-Copy Risk)
                </span>
                <span className="text-sm font-extrabold text-rose-700">
                  24% Authorship · 94% Pasted
                </span>
              </div>
              <p className="text-xs text-slate-600">
                <strong className="text-slate-900">Why resumes fail:</strong> Had &ldquo;Harvard
                Exchange&rdquo; pedigree &amp; slick corporate prose — but pasted 94% in 52s and
                collapsed under live questioning.
              </p>
              <div className="rounded-xl bg-rose-50/70 border border-rose-100 p-3.5 space-y-2 text-xs">
                <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                  <Mic className="h-3.5 w-3.5 text-rose-700" />
                  Defense Q: &ldquo;{caughtFaker.defenseTranscripts[0].question}&rdquo;
                </p>
                <p className="text-slate-700 italic">
                  &ldquo;{caughtFaker.defenseTranscripts[0].answer}&rdquo; (29s)
                </p>
                <p className="font-semibold text-rose-800">
                  ✗ {caughtFaker.defenseTranscripts[0].agentNote}
                </p>
              </div>
            </div>
          </div>

          {/* Ranked Blind Shortlist Table */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Blind Shortlist (All 5 Ranked · Zero Names or Universities Visible)
                </h2>
                <p className="text-xs text-slate-500">
                  Click any row below to inspect their scrubbed work, voice defense transcript, and
                  guaranteed Mentor Learning Feedback.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                <BookOpen className="h-3.5 w-3.5 text-emerald-600" />
                5/5 Received Learning Feedback
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3">Rank</th>
                    <th className="px-6 py-3">Blind ID</th>
                    <th className="px-6 py-3">Merit Score</th>
                    <th className="px-6 py-3">Authorship Confidence</th>
                    <th className="px-6 py-3">Paste Ratio</th>
                    <th className="px-6 py-3">PII Scrubbed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {rankedCandidates.map((cand, idx) => {
                    const isSelected = cand.id === selectedCandidate.id;
                    return (
                      <tr
                        key={cand.id}
                        onClick={() => setSelectedId(cand.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? "bg-emerald-50/60" : "hover:bg-slate-50"
                        }`}
                      >
                        <td className="px-6 py-3.5 font-bold text-slate-900">#{idx + 1}</td>
                        <td className="px-6 py-3.5 font-mono font-semibold text-slate-900">
                          {cand.blindAlias}
                          {cand.isHiddenFaker && (
                            <span className="ml-2 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-sans font-bold text-rose-800">
                              FAKER CAUGHT
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-3.5 font-bold text-slate-900">
                          {cand.evaluation.overallScore}/100
                        </td>
                        <td className="px-6 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              cand.evaluation.authorship.verdict === "Verified Human Author"
                                ? "bg-emerald-50 text-emerald-800"
                                : "bg-rose-50 text-rose-800"
                            }`}
                          >
                            {cand.evaluation.authorship.score}% ·{" "}
                            {cand.evaluation.authorship.verdict}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-slate-600">
                          {Math.round(cand.evaluation.authorship.pasteRatio * 100)}%
                        </td>
                        <td className="px-6 py-3.5 text-slate-600">
                          {cand.evaluation.piiRedactionCount} fields
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Selected Candidate Deep Inspector */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <EyeOff className="h-4 w-4 text-emerald-600" />
                  Inspecting {selectedCandidate.blindAlias} — PII-Stripped Submission &amp; Live
                  Defense
                </h3>
                <span className="text-xs text-slate-500">
                  Recruiters NEVER see the raw unredacted text
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-1.5">
                    Anonymized Work Seen by Scorer
                  </p>
                  <pre className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-800 max-h-64 overflow-y-auto leading-relaxed">
                    {stripPii(selectedCandidate.rawSubmissionWithPii).sanitizedText}
                  </pre>
                </div>

                <div className="space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    90-Second Voice Defense Transcripts
                  </p>
                  {selectedCandidate.defenseTranscripts.map((t, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs space-y-1.5"
                    >
                      <p className="font-semibold text-slate-900">
                        Q{i + 1}: {t.question}
                      </p>
                      <p className="text-slate-700 italic">
                        &ldquo;{t.answer}&rdquo; ({t.responseSeconds}s)
                      </p>
                      <p
                        className={`font-semibold ${
                          selectedCandidate.isHiddenFaker ? "text-rose-700" : "text-emerald-700"
                        }`}
                      >
                        Agent Note: {t.agentNote}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <ResultsCard result={selectedCandidate.evaluation} hideShareActions />
          </div>
        </>
      )}
    </div>
  );
}
