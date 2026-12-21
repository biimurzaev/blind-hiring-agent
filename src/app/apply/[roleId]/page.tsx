"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  EyeOff,
  Mic,
  Lock,
  Upload,
  AlertTriangle,
  Loader2,
  X,
  CheckCircle2,
} from "lucide-react";
import { stripPii } from "@/lib/pii-stripper";
import {
  DefenseAnswer,
  DefenseQuestion,
  DeliverableFormat,
  EvaluationResult,
  SandboxTask,
  WorkspaceTelemetry,
} from "@/lib/types";
import { VoiceDefenseModal } from "@/components/VoiceDefenseModal";
import { ResultsCard } from "@/components/ResultsCard";
import { UI_STRINGS } from "@/lib/i18n";

interface PublicRole {
  id: string;
  companyLabel: string;
  roleTitle: string;
  deliverableFormat: DeliverableFormat;
  purpleStyle: string;
  dealbreakers: string;
  task: SandboxTask;
}

function ApplyRoleContent() {
  const params = useParams<{ roleId: string }>();
  const roleId = params?.roleId || "";

  const [role, setRole] = useState<PublicRole | null>(null);
  const [loadingRole, setLoadingRole] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [submission, setSubmission] = useState("");
  const [lockedContact, setLockedContact] = useState("");
  const [visualDataUrl, setVisualDataUrl] = useState<string>("");
  const [visualFileName, setVisualFileName] = useState<string>("");
  const [showPiiPreview, setShowPiiPreview] = useState(false);

  const startTimeRef = useRef<number>(Date.now());
  const [pasteCount, setPasteCount] = useState(0);
  const [pastedChars, setPastedChars] = useState(0);
  const [pastedSnippets, setPastedSnippets] = useState<string[]>([]);
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [keystrokeCount, setKeystrokeCount] = useState(0);
  const [defenseCancelCount, setDefenseCancelCount] = useState(0);

  const [loadingStage, setLoadingStage] = useState<null | "questions" | "evaluating">(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [defenseQuestions, setDefenseQuestions] = useState<DefenseQuestion[] | null>(null);
  const [usedLiveGemini, setUsedLiveGemini] = useState(false);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch(`/api/roles/${encodeURIComponent(roleId)}`);
        if (!res.ok) {
          if (active) setNotFound(true);
          return;
        }
        const data = await res.json();
        if (active && data.role) {
          setRole(data.role);
          setSubmission(data.role.task.starterTemplate || "");
        }
      } catch {
        if (active) setNotFound(true);
      } finally {
        if (active) setLoadingRole(false);
      }
    }
    if (roleId) load();
    return () => {
      active = false;
    };
  }, [roleId]);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden) setTabSwitchCount((c) => c + 1);
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  const roleLang = role?.task.lang === "ru" ? "ru" : "en";
  const w = UI_STRINGS[roleLang].workspace;

  const livePiiPreview = useMemo(() => stripPii(submission), [submission]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setErrorMsg("Please upload a PNG, JPG, or WebP image.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg("Please keep your visual sample under 2MB.");
      return;
    }
    setErrorMsg(null);
    const reader = new FileReader();
    reader.onload = () => {
      setVisualDataUrl(String(reader.result || ""));
      setVisualFileName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleStartDefense = async () => {
    setErrorMsg(null);
    if (!role) return;
    if (submission.trim().length < 40) {
      setErrorMsg("Please write at least 40 characters before starting the 90-second defense.");
      return;
    }
    if (!lockedContact.trim()) {
      setErrorMsg("Please add your Telegram, WhatsApp, or Email in the locked contact box so the team can invite you if shortlisted.");
      return;
    }

    setLoadingStage("questions");
    try {
      const res = await fetch("/api/defense/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId: role.id,
          submission,
          lang: roleLang,
          retryAttempt: defenseCancelCount,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate defense questions.");
      setDefenseQuestions(data.questions);
      setUsedLiveGemini(Boolean(data.usedLiveGemini));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not start Defense Agent.");
    } finally {
      setLoadingStage(null);
    }
  };

  const handleDefenseComplete = async (answers: DefenseAnswer[]) => {
    if (!role) return;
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
      defenseCancelCount,
      pastedSnippets,
    };

    try {
      const res = await fetch("/api/defense/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId: role.id,
          submission,
          lang: roleLang,
          lockedContact: lockedContact.trim(),
          visualDataUrl: visualDataUrl || undefined,
          visualFileName: visualFileName || undefined,
          telemetry,
          answers,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Evaluation failed.");
      setEvaluation(data as EvaluationResult);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Evaluation failed.");
    } finally {
      setLoadingStage(null);
    }
  };

  if (loadingRole) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-slate-500">
        Loading blind screening task...
      </div>
    );
  }

  if (notFound || !role) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">Screening Link Not Found</h1>
        <p className="text-sm text-slate-600">
          This hiring link may have expired or been mistyped.
        </p>
        <Link
          href="/"
          className="inline-flex items-center rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Go to ByMerit Home
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Blind Screening by {role.companyLabel}
          </p>
          <h1 className="text-2xl font-extrabold text-slate-900">{role.task.title}</h1>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          <ShieldCheck className="h-3.5 w-3.5" />
          {role.task.nonCommercialBadge}
        </span>
      </div>

      {evaluation ? (
        <div className="space-y-5">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 flex items-center gap-3 text-sm text-emerald-900">
            <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" />
            <span>
              <strong>{role.companyLabel}:</strong> {w.submittedBanner}
            </span>
          </div>
          <ResultsCard result={evaluation} viewerRole="applicant" hideShareActions />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Brief */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Fictional Scenario (30 min)
                </h2>
                <p className="text-sm text-slate-700 leading-relaxed">{role.task.scenario}</p>
              </div>

              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Constraints &amp; Team Style
                </h2>
                <ul className="space-y-1.5 text-sm text-slate-700">
                  {role.task.constraints.map((c, idx) => (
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
                <p className="text-sm text-slate-800 leading-relaxed">
                  {role.task.deliverablePrompt}
                </p>
              </div>
            </div>
          </div>

          {/* Workspace */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900">Your Anonymous Submission</h2>
                <button
                  type="button"
                  onClick={() => setShowPiiPreview((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <EyeOff className="h-3.5 w-3.5" />
                  PII Scrubbed ({livePiiPreview.totalRedactions})
                </button>
              </div>

              {/* Optional / Visual Sample Upload */}
              {role.deliverableFormat === "visual" && (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Upload className="h-3.5 w-3.5 text-emerald-600" />
                      Attach Visual Sample (PNG / JPG / WebP, max 2MB)
                    </span>
                    {visualDataUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setVisualDataUrl("");
                          setVisualFileName("");
                        }}
                        className="text-xs text-rose-600 hover:underline inline-flex items-center gap-1"
                      >
                        <X className="h-3 w-3" /> Remove
                      </button>
                    )}
                  </div>

                  {visualDataUrl ? (
                    <div className="space-y-1.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={visualDataUrl}
                        alt="Candidate visual sample"
                        className="max-h-56 rounded-lg border border-slate-200 object-contain bg-white"
                      />
                      <p className="text-[11px] text-slate-500">{visualFileName}</p>
                    </div>
                  ) : (
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleImageUpload}
                      className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-900 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-slate-800"
                    />
                  )}
                </div>
              )}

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
                  if (pasted.trim().length >= 12) {
                    setPastedSnippets((prev) => [...prev, pasted.trim()].slice(-10));
                  }
                }}
                rows={12}
                className="w-full rounded-xl border border-slate-300 bg-slate-50/60 p-4 font-mono text-sm text-slate-900 leading-relaxed focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                placeholder="Write your practical solution here in your own words..."
              />

              {showPiiPreview && (
                <pre className="whitespace-pre-wrap rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 font-mono text-xs text-slate-800 max-h-40 overflow-y-auto">
                  {livePiiPreview.sanitizedText}
                </pre>
              )}

              {/* Locked Contact Info (Hidden During Blind Ranking) */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-emerald-700" />
                  {w.lockedContactLabel}
                </label>
                <input
                  type="text"
                  required
                  value={lockedContact}
                  onChange={(e) => setLockedContact(e.target.value)}
                  placeholder={w.lockedContactPlaceholder}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
                <p className="text-[11px] text-slate-500">{w.lockedContactHint}</p>
              </div>

              {errorMsg && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={loadingStage !== null}
                  onClick={handleStartDefense}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition-colors"
                >
                  {loadingStage === "questions" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {w.readingWork}
                    </>
                  ) : loadingStage === "evaluating" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {w.scoringProof}
                    </>
                  ) : (
                    <>
                      <Mic className="h-4 w-4 text-emerald-400" />
                      {w.submitDefense}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {defenseQuestions && (
        <VoiceDefenseModal
          questions={defenseQuestions}
          usedLiveGemini={usedLiveGemini}
          lang={roleLang}
          onComplete={handleDefenseComplete}
          onCancel={(abandonedAfterReveal) => {
            if (abandonedAfterReveal) {
              setDefenseCancelCount((c) => c + 1);
            }
            setDefenseQuestions(null);
          }}
        />
      )}
    </div>
  );
}

export default function ApplyRolePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-slate-500">
          Loading blind screening task...
        </div>
      }
    >
      <ApplyRoleContent />
    </Suspense>
  );
}
