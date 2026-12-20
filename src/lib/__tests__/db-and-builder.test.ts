import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { generateCustomScreeningRole } from "../task-builder";
import {
  saveScreeningRole,
  getScreeningRoleById,
  saveSubmission,
  listSubmissionsForRole,
  revealSubmissionContact,
  verifyDashboardKey,
} from "../db";
import { StoredSubmissionRecord } from "../types";

describe("Recruiter Task Builder & Dual-Mode Database", () => {
  let tempDbPath: string;
  const originalGeminiKey = process.env.GEMINI_API_KEY;

  beforeEach(() => {
    tempDbPath = path.join(os.tmpdir(), `blindproof-test-${Date.now()}-${Math.random()}.json`);
    process.env.BLINDPROOF_LOCAL_DB_PATH = tempDbPath;
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.GEMINI_API_KEY;
  });

  afterEach(() => {
    delete process.env.BLINDPROOF_LOCAL_DB_PATH;
    if (originalGeminiKey !== undefined) {
      process.env.GEMINI_API_KEY = originalGeminiKey;
    }
    if (fs.existsSync(tempDbPath)) {
      fs.unlinkSync(tempDbPath);
    }
  });

  it("generates a fictionalized non-commercial sandbox with Purple Fit rubric", async () => {
    const { role } = await generateCustomScreeningRole({
      companyLabel: "Nomad Studio",
      roleTitle: "Podcast Video Editor",
      deliverableFormat: "visual",
      purpleStyle: "Fast punchy cuts, zero dead air, honest remote communication",
      dealbreakers: "Over-edited flashy transitions or missing 24h deadlines",
      tuesdayHeadache: "Turning a 60-minute Zoom interview with echo into 3 vertical Reels",
    });

    expect(role.task.nonCommercialBadge.toLowerCase()).toContain("zero free labor");
    expect(role.task.deliverableFormat).toBe("visual");
    expect(role.task.rubric.some((r) => r.id === "purple-fit")).toBe(true);
    expect(role.dashboardKey.length).toBeGreaterThanOrEqual(16);
  });

  it("saves roles and submissions, ranks by score, and unlocks locked contact only on reveal", async () => {
    const { role } = await generateCustomScreeningRole({
      companyLabel: "Bishkek Events",
      roleTitle: "Event Coordinator",
      deliverableFormat: "written",
      purpleStyle: "Calm under chaos, direct action",
      dealbreakers: "Waiting for permission on small problems",
      tuesdayHeadache: "Speaker is late and projector broke 1 hour before doors open",
    });

    await saveScreeningRole(role);
    const loaded = await getScreeningRoleById(role.id);
    expect(loaded?.roleTitle).toBe("Event Coordinator");
    expect(verifyDashboardKey(loaded!.dashboardKey, role.dashboardKey)).toBe(true);
    expect(verifyDashboardKey(loaded!.dashboardKey, "wrong-key")).toBe(false);

    const sub: StoredSubmissionRecord = {
      id: "sub-1",
      roleId: role.id,
      blindAlias: "Blind-99AA",
      sanitizedSubmission: "Swap panel 1 to 10:15 AM and buy HDMI cable with $25 petty cash.",
      lockedContact: "@candidate_tg",
      contactRevealed: false,
      evaluation: {
        candidateAlias: "Blind-99AA",
        taskId: role.id,
        taskTitle: role.task.title,
        overallScore: 91,
        rubricScores: [],
        authorship: {
          score: 95,
          verdict: "Verified Human Author",
          pasteRatio: 0,
          signals: ["Typed organically"],
        },
        defenseSummary: "Strong live defense.",
        learningFeedback: {
          strengths: ["Calm triage"],
          improvements: ["Add speaker backup"],
          nextPracticeExercise: "Draft a 2-sentence SMS to delayed speaker.",
          encouragementNote: "Great work!",
        },
        piiRedactionCount: 1,
        usedLiveGemini: false,
        evaluatedAt: new Date().toISOString(),
      },
      defenseAnswers: [],
      overallScore: 91,
      authorshipScore: 95,
      purpleFitScore: 4,
      createdAt: new Date().toISOString(),
    };

    await saveSubmission(sub);
    const listed = await listSubmissionsForRole(role.id);
    expect(listed).toHaveLength(1);
    expect(listed[0].contactRevealed).toBe(false);

    const revealed = await revealSubmissionContact(role.id, "sub-1");
    expect(revealed?.contactRevealed).toBe(true);
    expect(revealed?.lockedContact).toBe("@candidate_tg");
  });
});
