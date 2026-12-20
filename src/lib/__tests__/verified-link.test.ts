import { describe, it, expect } from "vitest";
import { signVerifiedReport, verifySignedReport } from "../verified-link";
import { EvaluationResult } from "../types";

const sampleEvaluation: EvaluationResult = {
  candidateAlias: "Candidate #A7F2",
  taskId: "marketing-launch-audit",
  taskTitle: "Junior Marketing Campaign Rescue",
  overallScore: 89,
  rubricScores: [
    {
      criterionId: "root-cause",
      label: "Root-Cause Diagnosis",
      score: 4,
      maxScore: 4,
      rationale: "Correctly isolated landing-page conversion bottleneck.",
    },
  ],
  authorship: {
    score: 94,
    verdict: "Verified Human Author",
    pasteRatio: 0.02,
    signals: ["Typed organically", "Defended exact numbers live in 18s"],
  },
  defenseSummary: "Candidate defended exact dollar cuts and tradeoff math under 90s clock.",
  learningFeedback: {
    strengths: ["Sharp funnel math"],
    improvements: ["Add retention cohort metric"],
    nextPracticeExercise: "Draft a 1-paragraph landing page headline test.",
    encouragementNote: "Strong practical reasoning.",
  },
  piiRedactionCount: 2,
  usedLiveGemini: false,
  evaluatedAt: "2026-12-20T05:00:00.000Z",
};

describe("Verified Blind Defense Link (HMAC-SHA256)", () => {
  it("signs and verifies a report cleanly", () => {
    const token = signVerifiedReport(sampleEvaluation);
    const verified = verifySignedReport(token);

    expect(verified.valid).toBe(true);
    expect(verified.payload?.candidateAlias).toBe("Candidate #A7F2");
    expect(verified.payload?.overallScore).toBe(89);
    expect(verified.payload?.authorship.score).toBe(94);
  });

  it("rejects a tampered token if even one character is altered", () => {
    const token = signVerifiedReport(sampleEvaluation);
    const [dataPart, sigPart] = token.split(".");
    const tamperedData =
      dataPart.slice(0, -1) + (dataPart.endsWith("A") ? "B" : "A");
    const tamperedToken = `${tamperedData}.${sigPart}`;

    const verified = verifySignedReport(tamperedToken);
    expect(verified.valid).toBe(false);
    expect(verified.payload).toBeNull();
  });
});
