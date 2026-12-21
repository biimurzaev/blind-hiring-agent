import { describe, it, expect } from "vitest";
import { computeAuthorshipBreakdown } from "../telemetry";
import { DefenseAnswer, WorkspaceTelemetry } from "../types";

describe("computeAuthorshipBreakdown", () => {
  it("rewards authentic human work with low paste ratio and strong timed voice defense", () => {
    const telemetry: WorkspaceTelemetry = {
      elapsedSeconds: 820,
      pasteCount: 0,
      pastedChars: 0,
      totalChars: 920,
      tabSwitchCount: 1,
      keystrokeCount: 1050,
    };
    const answers: DefenseAnswer[] = [
      {
        questionId: "q1",
        question: "Why did you cut TikTok ads first?",
        transcript:
          "Because CTR was fine at 3.4% so traffic wasn't the bottleneck, landing page conversion at 0.66% was. Cutting $420 from cold TikTok freed $280 for a sample pack.",
        inputMode: "voice",
        responseSeconds: 18,
        timeLimitSeconds: 30,
      },
      {
        questionId: "q2",
        question: "What breaks if budget drops another 20%?",
        transcript:
          "If we lose another $156, I pause all paid ads completely and double down on campus coffee tastings and referral codes since those cost almost zero.",
        inputMode: "voice",
        responseSeconds: 21,
        timeLimitSeconds: 30,
      },
    ];

    const result = computeAuthorshipBreakdown(telemetry, answers, 92);
    expect(result.score).toBeGreaterThanOrEqual(80);
    expect(result.verdict).toBe("Verified Human Author");
  });

  it("flags a ChatGPT copy-paste faker with high paste ratio, tab switches, and weak defense", () => {
    const telemetry: WorkspaceTelemetry = {
      elapsedSeconds: 45,
      pasteCount: 2,
      pastedChars: 1180,
      totalChars: 1210,
      tabSwitchCount: 6,
      keystrokeCount: 35,
    };
    const answers: DefenseAnswer[] = [
      {
        questionId: "q1",
        question: "Why did you allocate $350 to omni-channel synergy?",
        transcript: "Uh, I think it is generally good for marketing growth and engagement.",
        inputMode: "voice",
        responseSeconds: 29,
        timeLimitSeconds: 30,
      },
      {
        questionId: "q2",
        question: "What breaks if budget drops 20%?",
        transcript: "We would just optimize KPIs and reduce some costs.",
        inputMode: "voice",
        responseSeconds: 28,
        timeLimitSeconds: 30,
      },
    ];

    const result = computeAuthorshipBreakdown(telemetry, answers, 28);
    expect(result.score).toBeLessThan(50);
    expect(result.verdict).toBe("High AI-Copy Risk");
    expect(result.pasteRatio).toBeGreaterThan(0.8);
  });

  it("penalizes abandoning live defense mid-session and logs restart signal", () => {
    const cleanTelemetry: WorkspaceTelemetry = {
      elapsedSeconds: 600,
      pasteCount: 0,
      pastedChars: 0,
      totalChars: 600,
      tabSwitchCount: 0,
      keystrokeCount: 650,
      defenseCancelCount: 0,
    };
    const canceledTelemetry: WorkspaceTelemetry = {
      ...cleanTelemetry,
      defenseCancelCount: 2,
    };
    const answers: DefenseAnswer[] = [
      {
        questionId: "q1",
        question: "Why keep volunteers on-site?",
        transcript: "Because we need them at the doors to greet guests while ordering food online.",
        inputMode: "voice",
        responseSeconds: 15,
        timeLimitSeconds: 30,
      },
    ];

    const cleanResult = computeAuthorshipBreakdown(cleanTelemetry, answers, 85);
    const penalizedResult = computeAuthorshipBreakdown(canceledTelemetry, answers, 85);

    expect(penalizedResult.score).toBeLessThan(cleanResult.score - 10);
    expect(penalizedResult.signals.some((s) => s.includes("2 restarts logged"))).toBe(true);
  });

  it("caps authorship and flags High AI-Copy Risk when 80%+ is pasted even with a strong defense", () => {
    const pastedTelemetry: WorkspaceTelemetry = {
      elapsedSeconds: 180,
      pasteCount: 1,
      pastedChars: 900,
      totalChars: 950,
      tabSwitchCount: 1,
      keystrokeCount: 40,
    };
    const strongAnswers: DefenseAnswer[] = [
      {
        questionId: "q1",
        question: "Why this hook?",
        transcript: "Because real drivers relate to night glare more than spec numbers.",
        inputMode: "timed-typing",
        responseSeconds: 20,
        timeLimitSeconds: 60,
      },
    ];

    const result = computeAuthorshipBreakdown(pastedTelemetry, strongAnswers, 95);
    expect(result.score).toBeLessThanOrEqual(48);
    expect(result.verdict).toBe("High AI-Copy Risk");
  });
});
