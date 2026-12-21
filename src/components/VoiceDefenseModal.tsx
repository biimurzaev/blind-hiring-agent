"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import {
  Mic,
  MicOff,
  Keyboard,
  Clock,
  ArrowRight,
  ShieldAlert,
  CheckCircle2,
  ShieldCheck,
  Play,
} from "lucide-react";
import { DefenseAnswer, DefenseQuestion } from "@/lib/types";
import { Locale, UI_STRINGS } from "@/lib/i18n";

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
  lang?: Locale;
  onComplete: (answers: DefenseAnswer[]) => void;
  onCancel: (abandonedAfterReveal: boolean) => void;
}

const READ_WINDOW_SECONDS = 12;

export function VoiceDefenseModal({
  questions,
  usedLiveGemini,
  lang = "en",
  onComplete,
  onCancel,
}: VoiceDefenseModalProps) {
  const copy = UI_STRINGS[lang].defense;
  const isRu = lang === "ru";

  // 3 stages: "briefing" (Stage 2 disclaimer), "reading" (12s calm read), "answering" (30s active answer)
  const [phase, setPhase] = useState<"briefing" | "reading" | "answering">("briefing");
  const [currentIndex, setCurrentIndex] = useState(0);
  const currentQuestion = questions[currentIndex];

  const [readSecondsLeft, setReadSecondsLeft] = useState(READ_WINDOW_SECONDS);
  const [secondsLeft, setSecondsLeft] = useState(currentQuestion?.timeLimitSeconds ?? 60);
  const [inputMode, setInputMode] = useState<"voice" | "timed-typing">("voice");
  const [speechSupported, setSpeechSupported] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [micError, setMicError] = useState<string | null>(null);
  const [confirmExit, setConfirmExit] = useState(false);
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
      recognition.lang = lang === "ru" ? "ru-RU" : "en-US";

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
            ? isRu
              ? "Доступ к микрофону запрещён. Переключили на ввод текста на время."
              : "Microphone permission denied. Switched to 30-second timed typing fallback."
            : isRu
              ? `Ошибка микрофона (${event.error}). Вы можете напечатать ответ ниже.`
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
      setMicError(
        isRu
          ? "Не удалось включить микрофон. Переключили на ввод текста."
          : "Could not access microphone. Switched to 30-second timed typing fallback."
      );
      setInputMode("timed-typing");
    }
  }, [lang, isRu]);

  const beginAnswering = useCallback(
    (mode: "voice" | "timed-typing") => {
      setInputMode(mode);
      setPhase("answering");
      setSecondsLeft(currentQuestion?.timeLimitSeconds ?? 60);
      if (mode === "voice" && speechSupported) {
        startRecording();
      }
    },
    [currentQuestion?.timeLimitSeconds, speechSupported, startRecording]
  );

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
      setPhase("reading");
      setReadSecondsLeft(READ_WINDOW_SECONDS);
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

  // Store latest callbacks in refs so typing never resets the 1-second interval!
  const advanceRef = useRef(advanceQuestion);
  useEffect(() => {
    advanceRef.current = advanceQuestion;
  }, [advanceQuestion]);

  const beginRef = useRef(beginAnswering);
  useEffect(() => {
    beginRef.current = beginAnswering;
  }, [beginAnswering]);

  // Phase 1 timer: 12-second calm reading window before auto-starting answer clock
  useEffect(() => {
    if (phase !== "reading" || !currentQuestion) return;
    const interval = setInterval(() => {
      setReadSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setTimeout(() => beginRef.current(speechSupported ? inputMode : "timed-typing"), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [phase, currentIndex, currentQuestion, speechSupported, inputMode]);

  // Phase 2 timer: 60-second active answer countdown (never freezes while typing!)
  useEffect(() => {
    if (phase !== "answering" || !currentQuestion) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setTimeout(() => advanceRef.current(), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [phase, currentIndex, currentQuestion]);

  useEffect(() => {
    return () => stopRecording();
  }, [stopRecording]);

  if (!currentQuestion) return null;

  // Stage 2 Briefing / Disclaimer Screen
  if (phase === "briefing") {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
        <div className="w-full max-w-xl rounded-3xl border border-slate-200/90 bg-white shadow-2xl overflow-hidden animate-surface-enter">
          <div className="bg-slate-900 px-6 py-5 text-white flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                {isRu ? "Этап 2 из 2 · Перед началом" : "Stage 2 of 2 · Before You Start"}
              </p>
              <h2 className="text-lg font-extrabold tracking-tight">
                {isRu
                  ? "Как проходит короткая проверка логики"
                  : "How the 3-Question Thinking Check Works"}
              </h2>
            </div>
          </div>

          <div className="p-6 space-y-5">
            <p className="text-sm text-slate-600 leading-relaxed text-pretty">
              {isRu
                ? "Мы зададим 3 коротких вопроса по вашему же ответу — чтобы увидеть, как вы рассуждаете вживую, а не проверять знание сложных терминов."
                : "You will see 3 short follow-up questions about your own written choices — designed to see how you think in real life, not to test memorized jargon."}
            </p>

            <div className="space-y-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm">
                <p className="font-bold text-slate-900">
                  {isRu
                    ? "1. Сначала спокойно прочитайте вопрос (до 12 секунд)"
                    : "1. Read the question calmly first (up to 12 seconds)"}
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {isRu
                    ? "Таймер ответа НЕ запускается сразу — у вас есть время прочитать вопрос и подготовиться."
                    : "Your answer clock does NOT start immediately — you get a short reading window first."}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm">
                <p className="font-bold text-slate-900">
                  {isRu
                    ? "2. 60 секунд (1 минута) на ответ после нажатия «Начать ответ / Запись»"
                    : "2. 60 seconds (1 minute) starts right after you press Record / Start"}
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {isRu
                    ? "Можно отвечать голосом через микрофон или выбрать ввод текста на время."
                    : "Speak using your microphone, or choose Timed Typing if your mic is muted."}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-sm">
                <p className="font-bold text-emerald-950">
                  {isRu
                    ? "3. Главное — ваше «почему», а не идеальная речь"
                    : "3. Plain common sense wins — accents & grammar are never penalized"}
                </p>
                <p className="text-xs text-emerald-900/80 mt-0.5">
                  {isRu
                    ? "Пожалуйста, не переключайте вкладки во время защиты."
                    : "Please stay on this tab during the defense (tab switches are logged)."}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => onCancel(false)}
                className="text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                {copy.cancel}
              </button>

              <button
                type="button"
                onClick={() => {
                  setPhase("reading");
                  setReadSecondsLeft(READ_WINDOW_SECONDS);
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-[background-color,transform] duration-150 ease-out active:scale-[0.98]"
              >
                <Play className="h-4 w-4 translate-x-[1px] text-emerald-400 fill-emerald-400" />
                <span>{isRu ? "Всё понятно — показать вопрос 1" : "I'm Ready — Show Question 1"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const progressPct = Math.round(((currentIndex + 1) / questions.length) * 100);
  const timerUrgent = phase === "answering" && secondsLeft <= 8;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl rounded-3xl border border-slate-200/90 bg-white shadow-2xl overflow-hidden animate-surface-enter">
        {/* Header */}
        <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span
              className={`flex h-2.5 w-2.5 rounded-full ${
                phase === "answering" ? "bg-rose-400 animate-pulse" : "bg-emerald-400"
              }`}
            />
            <div>
              <h2 className="text-sm font-bold tracking-tight">{copy.title}</h2>
              <p className="text-xs text-slate-400">
                {copy.questionOf} {currentIndex + 1} / {questions.length} ·{" "}
                {phase === "reading"
                  ? isRu
                    ? "Чтение вопроса"
                    : "Reading Question"
                  : usedLiveGemini
                    ? "Gemini 3.5 Flash-Lite"
                    : "Local Mode"}
              </p>
            </div>
          </div>

          <div
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-mono font-bold tabular-nums ${
              phase === "reading"
                ? "bg-amber-500/20 text-amber-200 border border-amber-400/40"
                : timerUrgent
                  ? "bg-rose-500/20 text-rose-300 border border-rose-400/40"
                  : "bg-slate-800 text-emerald-300 border border-slate-700"
            }`}
          >
            <Clock className="h-4 w-4" />
            {phase === "reading" ? (
              <span>
                {isRu ? "Чтение" : "Read"} 0:{readSecondsLeft.toString().padStart(2, "0")}
              </span>
            ) : (
              <span>
                {Math.floor(secondsLeft / 60)}:{(secondsLeft % 60).toString().padStart(2, "0")}
              </span>
            )}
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
              {copy.inspectingLabel}
            </p>
            <p className="text-sm text-amber-950 italic">&ldquo;{currentQuestion.targetQuote}&rdquo;</p>
          </div>

          {/* Agent Question */}
          <div>
            <p className="text-lg font-semibold text-slate-900 leading-snug text-pretty">
              {currentQuestion.question}
            </p>
            <p className="mt-1.5 text-xs text-slate-500">{copy.fairnessNote}</p>
          </div>

          {phase === "reading" ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 text-center space-y-4">
              <p className="text-xs font-semibold text-emerald-900">
                {isRu
                  ? "Прочитайте вопрос спокойно. Таймер 1 минута начнётся, когда вы нажмёте кнопку ниже:"
                  : "Read the question calmly. Your 1-minute answer clock starts the moment you press below:"}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {speechSupported && (
                  <button
                    type="button"
                    onClick={() => beginAnswering("voice")}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition-[background-color,transform] duration-150 ease-out active:scale-[0.98]"
                  >
                    <Mic className="h-4 w-4" />
                    <span>
                      {isRu ? "Нажать запись и начать (1 мин.)" : "Press Record & Start (1 min)"}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => beginAnswering("timed-typing")}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-[background-color,transform] duration-150 ease-out active:scale-[0.98]"
                >
                  <Keyboard className="h-4 w-4" />
                  <span>
                    {isRu ? "Ответить текстом (1 мин.)" : "Use Timed Typing (1 min)"}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Active Answering Controls */}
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
                      {copy.voiceBtn}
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
                    {copy.typingBtn}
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
                        <MicOff className="h-3.5 w-3.5" /> {copy.stopMicBtn}
                      </>
                    ) : (
                      <>
                        <Mic className="h-3.5 w-3.5" /> {copy.speakBtn}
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

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  {inputMode === "voice"
                    ? isRecording
                      ? copy.listeningLabel
                      : copy.speakPromptLabel
                    : copy.typingPromptLabel}
                </label>
                <textarea
                  value={transcript}
                  onChange={(e) => {
                    setTranscript(e.target.value);
                    finalTranscriptRef.current = e.target.value;
                  }}
                  onPaste={(e) => {
                    e.preventDefault();
                    setMicError(copy.pasteBlocked);
                  }}
                  rows={4}
                  placeholder={copy.placeholder}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              {confirmExit && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-rose-900">
                  <span>
                    {isRu
                      ? "Внимание: выход после показа вопроса фиксируется в рейтинге подлинности, а при повторе будут сгенерированы совершенно другие вопросы."
                      : "Warning: Leaving after seeing a question is logged in your Authorship Score, and retrying will generate completely different questions."}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setConfirmExit(false)}
                      className="rounded-lg bg-white border border-slate-300 px-2.5 py-1 font-semibold text-slate-800"
                    >
                      {isRu ? "Остаться" : "Stay"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        stopRecording();
                        onCancel(true);
                      }}
                      className="rounded-lg bg-rose-600 px-2.5 py-1 font-semibold text-white"
                    >
                      {isRu ? "Выйти всё равно" : "Exit Anyway"}
                    </button>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => setConfirmExit(true)}
                  className="text-xs font-medium text-slate-500 hover:text-rose-700"
                >
                  {copy.cancel}
                </button>

                <button
                  type="button"
                  onClick={advanceQuestion}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-[background-color,transform] duration-150 ease-out active:scale-[0.98]"
                >
                  {currentIndex + 1 < questions.length ? (
                    <>
                      {copy.nextQ} <ArrowRight className="h-4 w-4" />
                    </>
                  ) : (
                    <>
                      {copy.finishScore} <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
