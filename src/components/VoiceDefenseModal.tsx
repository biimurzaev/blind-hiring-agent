"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Mic, MicOff, Keyboard, Clock, ArrowRight, ShieldAlert, CheckCircle2 } from "lucide-react";
import { DefenseAnswer, DefenseQuestion } from "@/lib/types";

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [altIndex: number]: { transcript: string };
    };
  };
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  }
}

interface VoiceDefenseModalProps {
  questions: DefenseQuestion[];
  usedLiveGemini: boolean;
  onComplete: (answers: DefenseAnswer[]) => void;
  onCancel: () => void;
}

export function VoiceDefenseModal({
  questions,
  usedLiveGemini,
  onComplete,
  onCancel,
}: VoiceDefenseModalProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const currentQuestion = questions[currentIndex];

  const [secondsLeft, setSecondsLeft] = useState(currentQuestion?.timeLimitSeconds ?? 30);
  const [inputMode, setInputMode] = useState<"voice" | "timed-typing">("voice");
  const [speechSupported, setSpeechSupported] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [micError, setMicError] = useState<string | null>(null);
  const [collectedAnswers, setCollectedAnswers] = useState<DefenseAnswer[]>([]);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const finalTranscriptRef = useRef("");
  const submittedRef = useRef(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!Ctor) {
        setSpeechSupported(false);
        setInputMode("timed-typing");
      }
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors if already stopped
      }
      recognitionRef.current = null;
    }
    setIsRecording(false);
  }, []);

  const startRecording = useCallback(() => {
    if (typeof window === "undefined") return;
    const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Ctor) {
      setSpeechSupported(false);
      setInputMode("timed-typing");
      return;
    }

    setMicError(null);
    try {
      const recognition = new Ctor();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const piece = event.results[i][0]?.transcript || "";
          if (event.results[i].isFinal) {
            finalTranscriptRef.current += `${piece} `;
          } else {
            interim += piece;
          }
        }
        setTranscript(`${finalTranscriptRef.current}${interim}`.trim());
      };

      recognition.onerror = (event) => {
        setMicError(
          event.error === "not-allowed"
            ? "Microphone permission denied. Switched to 30-second timed typing fallback."
            : `Mic issue (${event.error}). You can use timed typing below.`
        );
        setIsRecording(false);
        setInputMode("timed-typing");
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
      setIsRecording(true);
    } catch {
      setMicError("Could not access microphone. Switched to 30-second timed typing fallback.");
      setInputMode("timed-typing");
    }
  }, []);

  const advanceQuestion = useCallback(() => {
    if (!currentQuestion || submittedRef.current) return;
    stopRecording();

    const elapsed = Math.max(1, currentQuestion.timeLimitSeconds - secondsLeft);
    const answer: DefenseAnswer = {
      questionId: currentQuestion.id,
      question: currentQuestion.question,
      transcript: transcript.trim() || "[No verbal/typed response before timer expired]",
      inputMode,
      responseSeconds: elapsed,
      timeLimitSeconds: currentQuestion.timeLimitSeconds,
    };

    const nextAnswers = [...collectedAnswers, answer];
    if (currentIndex + 1 < questions.length) {
      setCollectedAnswers(nextAnswers);
      setCurrentIndex((prev) => prev + 1);
      setSecondsLeft(questions[currentIndex + 1].timeLimitSeconds);
      setTranscript("");
      finalTranscriptRef.current = "";
      setMicError(null);
    } else {
      submittedRef.current = true;
      onComplete(nextAnswers);
    }
  }, [
    collectedAnswers,
    currentIndex,
    currentQuestion,
    inputMode,
    onComplete,
    questions,
    secondsLeft,
    stopRecording,
    transcript,
  ]);

  // Countdown timer per question
  useEffect(() => {
    if (!currentQuestion) return;
    if (secondsLeft <= 0) {
      advanceQuestion();
      return;
    }
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft, currentQuestion, advanceQuestion]);

  // Cleanup recognition on unmount
  useEffect(() => {
    return () => stopRecording();
  }, [stopRecording]);

  if (!currentQuestion) return null;

  const progressPct = Math.round(((currentIndex + 1) / questions.length) * 100);
  const timerUrgent = secondsLeft <= 8;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl rounded-3xl border border-slate-200/90 bg-white shadow-2xl overflow-hidden animate-surface-enter">
        {/* Header */}
        <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <div>
              <h2 className="text-sm font-bold tracking-tight">
                90-Second Timed Live Defense Agent
              </h2>
              <p className="text-xs text-slate-400">
                Question {currentIndex + 1} of {questions.length} ·{" "}
                {usedLiveGemini ? "Live Gemini 3.5 Flash-Lite" : "Local Defense Mode"}
              </p>
            </div>
          </div>

          <div
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-mono font-bold tabular-nums ${
              timerUrgent
                ? "bg-rose-500/20 text-rose-300 border border-rose-400/40"
                : "bg-slate-800 text-emerald-300 border border-slate-700"
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>0:{secondsLeft.toString().padStart(2, "0")}</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-1.5 w-full bg-slate-100">
          <div
            className="h-full bg-emerald-600 transition-[width] duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="p-6 space-y-5">
          {/* Quoted Target from Submission */}
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-800 mb-1">
              Inspecting your exact submission
            </p>
            <p className="text-sm text-amber-950 italic">&ldquo;{currentQuestion.targetQuote}&rdquo;</p>
          </div>

          {/* Agent Question */}
          <div>
            <p className="text-lg font-semibold text-slate-900 leading-snug">
              {currentQuestion.question}
            </p>
            <p className="mt-1.5 text-xs text-slate-500">
              Plain-English logic only — accents &amp; non-native grammar are never penalized.
            </p>
          </div>

          {/* Input Mode Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-y border-slate-100 py-3">
            <div className="flex items-center gap-2">
              {speechSupported && (
                <button
                  type="button"
                  onClick={() => {
                    setInputMode("voice");
                    if (!isRecording) startRecording();
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    inputMode === "voice"
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <Mic className="h-3.5 w-3.5" />
                  Live Voice Mic
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  stopRecording();
                  setInputMode("timed-typing");
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  inputMode === "timed-typing"
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <Keyboard className="h-3.5 w-3.5" />
                Timed Typing Fallback
              </button>
            </div>

            {inputMode === "voice" && speechSupported && (
              <button
                type="button"
                onClick={isRecording ? stopRecording : startRecording}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-[background-color,border-color,transform] duration-150 ease-out active:scale-[0.98] ${
                  isRecording
                    ? "bg-rose-600 text-white animate-pulse"
                    : "bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
                }`}
              >
                {isRecording ? (
                  <>
                    <MicOff className="h-3.5 w-3.5" /> Stop Mic
                  </>
                ) : (
                  <>
                    <Mic className="h-3.5 w-3.5" /> Click to Speak
                  </>
                )}
              </button>
            )}
          </div>

          {micError && (
            <div className="flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>{micError}</span>
            </div>
          )}

          {/* Transcript / Answer Box */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {inputMode === "voice"
                ? isRecording
                  ? "Listening live... speak your answer clearly:"
                  : "Press 'Click to Speak' above (or type directly below):"
                : "Type your quick defense before the 30-second clock runs out:"}
            </label>
            <textarea
              value={transcript}
              onChange={(e) => {
                setTranscript(e.target.value);
                finalTranscriptRef.current = e.target.value;
              }}
              onPaste={(e) => {
                e.preventDefault();
                setMicError("Paste is disabled during the live 90-second defense.");
              }}
              rows={4}
              placeholder="Explain your exact reasoning in 2-3 plain sentences..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => {
                stopRecording();
                onCancel();
              }}
              className="text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              Cancel defense
            </button>

            <button
              type="button"
              onClick={advanceQuestion}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-[background-color,transform] duration-150 ease-out active:scale-[0.98]"
            >
              {currentIndex + 1 < questions.length ? (
                <>
                  Next Question <ArrowRight className="h-4 w-4" />
                </>
              ) : (
                <>
                  Finish Defense &amp; Score <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
