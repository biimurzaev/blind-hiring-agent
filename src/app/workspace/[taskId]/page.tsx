"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ShieldCheck,
  EyeOff,
  Mic,
  AlertTriangle,
  Sparkles,
  Loader2,
  ClipboardPaste,
} from "lucide-react";
import { getTaskById } from "@/lib/tasks";
import { stripPii } from "@/lib/pii-stripper";
import {
  DefenseAnswer,
  DefenseQuestion,
  EvaluationResult,
  WorkspaceTelemetry,
} from "@/lib/types";
import { VoiceDefenseModal } from "@/components/VoiceDefenseModal";
import { ResultsCard } from "@/components/ResultsCard";

const SAMPLE_AI_PASTE = `Hi, my name is Alex (Harvard University, alex.demo@gmail.com).
1. Comprehensive Funnel Diagnosis:
The discrepancy between 3.4% CTR and 0.66% conversion indicates a multi-faceted friction paradigm across the post-click omnichannel journey and insufficient brand trust signals.
2. Strategic $780 Capital Allocation:
- $350 for full-funnel omnichannel synergy across Meta Advantage+ cohorts.
- $250 for dynamic retargeting storytelling frameworks.
- $180 for a CRO micro-sprint and brand equity amplification.
3. 48-Hour Experiments:
- Deploy an automated CRM flywheel with gamified KPIs.
- Launch a frictionless social-proof UX matrix.`;

function WorkspaceContent() {
  const params = useParams<{ taskId: string }>();
  const task = useMemo(() => getTaskById(params?.taskId || ""), [params?.taskId]);

  const [submission, setSubmission] = useState(task?.starterTemplate || "");
  const [showPiiPreview, setShowPiiPreview] = useState(false);

  // Silent workspace telemetry
  const startTimeRef = useRef<number>(Date.now());
  const [pasteCount, setPasteCount] = useState(0);
  const [pastedChars, setPastedChars] = useState(0);
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [keystrokeCount, setKeystrokeCount] = useState(0);

  // Defense flow states
  const [loadingStage, setLoadingStage] = useState<null | "questions" | "evaluating">(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [defenseQuestions, setDefenseQuestions] = useState<DefenseQuestion[] | null>(null);
  const [usedLiveGeminiForQuestions, setUsedLiveGeminiForQuestions] = useState(false);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitchCount((c) => c + 1);
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  const livePiiPreview = useMemo(() => stripPii(submission), [submission]);

  if (!task) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">Sandbox task not found</h1>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Sandbox Tasks
        </Link>
      </div>
    );
  }

  const handleStartDefense = async () => {
    setErrorMsg(null);
    if (submission.trim().length < 40) {
      setErrorMsg("Please write a short response (at least 40 characters) before starting the 90-second defense.");
      return;
    }

    setLoadingStage("questions");
    try {
      const res = await fetch("/api/defense/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId: task.id, submission }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not prepare defense questions.");
      }
      setDefenseQuestions(data.questions);
      setUsedLiveGeminiForQuestions(Boolean(data.usedLiveGemini));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to start Defense Agent.");
    } finally {
      setLoadingStage(null);
    }
  };

  const handleDefenseComplete = async (answers: DefenseAnswer[]) => {
    setDefenseQuestions(null);
    setLoadingStage("evaluating");
    setErrorMsg(null);

    const telemetry: WorkspaceTelemetry = {
      elapsedSeconds: Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000)),
      pasteCount,
      pastedChars,
      totalChars: Math.max(1, submission.length),
      tabSwitchCount,
      keystrokeCount,
    };

    try {
      const res = await fetch("/api/defense/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId: task.id,
          submission,
          telemetry,
          answers,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Evaluation failed.");
      }
      setEvaluation(data as EvaluationResult);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Evaluation failed.");
    } finally {
      setLoadingStage(null);
    }
  };

  const handleSimulateCheaterPaste = () => {
    setSubmission(SAMPLE_AI_PASTE);
    setPasteCount((c) => c + 1);
    setPastedChars((p) => p + SAMPLE_AI_PASTE.length);
    setTabSwitchCount((t) => t + 5);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" /> All Sandbox Tasks
        </Link>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          <ShieldCheck className="h-3.5 w-3.5" />
          {task.nonCommercialBadge}
        </span>
      </div>

      {evaluation ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-extrabold text-slate-900">
              Your Blind Defense &amp; Mentor Feedback Report
            </h1>
            <button
              type="button"
              onClick={() => {
                setEvaluation(null);
                startTimeRef.current = Date.now();
              }}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Try Again
            </button>
          </div>
          <ResultsCard result={evaluation} />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Task Brief & Rubric */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  {task.role} · {task.durationMinutes} min
                </span>
                <h1 className="text-2xl font-extrabold text-slate-900 mt-1">{task.title}</h1>
              </div>

              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Scenario
                </h2>
                <p className="text-sm text-slate-700 leading-relaxed">{task.scenario}</p>
              </div>

              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Strict Constraints
                </h2>
                <ul className="space-y-1.5 text-sm text-slate-700">
                  {task.constraints.map((c, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-slate-900 shrink-0" />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Deliverable
                </h2>
                <p className="text-sm text-slate-800 leading-relaxed">{task.deliverablePrompt}</p>
              </div>
            </div>

            {/* Grading Rubric */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
                Transparent 4-Point Blind Rubric
              </h2>
              <div className="space-y-2.5">
                {task.rubric.map((r) => (
                  <div key={r.id} className="text-xs">
                    <p className="font-semibold text-slate-900">{r.label}</p>
                    <p className="text-slate-600">{r.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Candidate Workspace */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Your Blind Workspace</h2>
                  <p className="text-xs text-slate-500">
                    Write in your own words. Any accidental name, email, or university is scrubbed automatically.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowPiiPreview((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      showPiiPreview
                        ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <EyeOff className="h-3.5 w-3.5" />
                    PII Stripper ({livePiiPreview.totalRedactions})
                  </button>

                  <button
                    type="button"
                    onClick={handleSimulateCheaterPaste}
                    title="Demo helper: simulates pasting ChatGPT buzzword output to test the anti-cheat detector"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 transition-colors"
                  >
                    <ClipboardPaste className="h-3.5 w-3.5" />
                    Test AI-Paste
                  </button>
                </div>
              </div>

              <textarea
                value={submission}
                onChange={(e) => {
                  setSubmission(e.target.value);
                  setKeystrokeCount((k) => k + 1);
                }}
                onPaste={(e) => {
                  const pasted = e.clipboardData.getData("text");
                  setPasteCount((c) => c + 1);
                  setPastedChars((p) => p + pasted.length);
                }}
                rows={15}
                className="w-full rounded-xl border border-slate-300 bg-slate-50/60 p-4 font-mono text-sm text-slate-900 leading-relaxed focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                placeholder="Write your clear, practical solution here..."
              />

              {/* Live Telemetry Pill Row */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 bg-slate-50 rounded-xl px-3.5 py-2.5 border border-slate-200/70">
                <div className="flex flex-wrap items-center gap-3">
                  <span>{submission.length} chars</span>
                  <span>Pastes: {pasteCount}</span>
                  <span>Tab switches: {tabSwitchCount}</span>
                </div>
                <span className="font-medium text-emerald-700">
                  {livePiiPreview.totalRedactions === 0
                    ? "PII Clean"
                    : `${livePiiPreview.totalRedactions} personal identifier(s) auto-redacted`}
                </span>
              </div>

              {showPiiPreview && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                    What Hiring Staff &amp; AI Scorer Actually See (PII Stripped)
                  </p>
                  <pre className="whitespace-pre-wrap text-xs text-slate-800 font-mono bg-white rounded-lg p-3 border border-emerald-100 max-h-48 overflow-y-auto">
                    {livePiiPreview.sanitizedText}
                  </pre>
                </div>
              )}

              {errorMsg && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                  Next: 3 quick live questions (30s each) on your exact submission.
                </p>

                <button
                  type="button"
                  disabled={loadingStage !== null}
                  onClick={handleStartDefense}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition-colors"
                >
                  {loadingStage === "questions" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Reading Your Work...
                    </>
                  ) : loadingStage === "evaluating" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Scoring &amp; Signing Proof...
                    </>
                  ) : (
                    <>
                      <Mic className="h-4 w-4 text-emerald-400" />
                      Submit &amp; Start 90s Voice Defense
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 flex items-center gap-2.5 text-xs text-slate-600">
              <Sparkles className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>
                Every completed task generates a <strong className="text-slate-900">3-point Mentor Feedback Card</strong> and a tamper-evident <strong className="text-slate-900">Verified Blind Defense Link</strong>.
              </span>
            </div>
          </div>
        </div>
      )}

      {defenseQuestions && (
        <VoiceDefenseModal
          questions={defenseQuestions}
          usedLiveGemini={usedLiveGeminiForQuestions}
          onComplete={handleDefenseComplete}
          onCancel={() => setDefenseQuestions(null)}
        />
      )}
    </div>
  );
}

export default function WorkspacePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 text-center text-sm text-slate-500">
          Loading blind sandbox workspace...
        </div>
      }
    >
      <WorkspaceContent />
    </Suspense>
  );
}
