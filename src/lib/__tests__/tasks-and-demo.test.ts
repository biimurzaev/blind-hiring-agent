import { describe, it, expect } from "vitest";
import { SANDBOX_TASKS, getTaskById } from "../tasks";
import { JUDGE_DEMO_CANDIDATES } from "../demo-data";
import { stripPii } from "../pii-stripper";

describe("Sandbox Tasks & 1-Click Judge Demo Integrity", () => {
  it("provides 9 non-commercial sandbox tasks with 4-point rubrics", () => {
    expect(SANDBOX_TASKS).toHaveLength(9);
    const ids = new Set(SANDBOX_TASKS.map((t) => t.id));
    expect(ids.size).toBe(9);

    for (const task of SANDBOX_TASKS) {
      expect(task.rubric).toHaveLength(4);
      expect(task.nonCommercialBadge.toLowerCase()).toContain("zero free labor");
      expect(getTaskById(task.id)?.title).toBe(task.title);
    }
  });

  it("includes 5 demo candidates with 1 hidden ChatGPT faker who is caught and ranked last", () => {
    expect(JUDGE_DEMO_CANDIDATES).toHaveLength(5);
    const fakers = JUDGE_DEMO_CANDIDATES.filter((c) => c.isHiddenFaker);
    expect(fakers).toHaveLength(1);
    expect(fakers[0].evaluation.authorship.verdict).toBe("High AI-Copy Risk");

    const sorted = [...JUDGE_DEMO_CANDIDATES].sort(
      (a, b) => b.evaluation.overallScore - a.evaluation.overallScore
    );
    expect(sorted[0].evaluation.authorship.verdict).toBe("Verified Human Author");
    expect(sorted[sorted.length - 1].isHiddenFaker).toBe(true);

    // Every demo candidate has PII that gets deterministically scrubbed
    for (const cand of JUDGE_DEMO_CANDIDATES) {
      const stripped = stripPii(cand.rawSubmissionWithPii);
      expect(stripped.totalRedactions).toBeGreaterThanOrEqual(2);
      expect(cand.evaluation.learningFeedback.strengths.length).toBeGreaterThanOrEqual(1);
      expect(cand.evaluation.learningFeedback.improvements.length).toBeGreaterThanOrEqual(1);
    }
  });
});
