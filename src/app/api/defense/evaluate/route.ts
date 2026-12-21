import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getTaskById } from "@/lib/tasks";
import { getScreeningRoleById, saveSubmission } from "@/lib/db";
import { stripPii } from "@/lib/pii-stripper";
import { evaluateSubmissionAndDefense } from "@/lib/gemini";
import { signVerifiedReport } from "@/lib/verified-link";

const EvaluateSchema = z.object({
  taskId: z.string().min(1).max(80),
  submission: z.string().min(30).max(12000),
  lang: z.enum(["en", "ru"]).optional(),
  lockedContact: z.string().max(200).optional(),
  visualDataUrl: z
    .string()
    .max(3_000_000, "Visual image is too large (keep under ~2MB).")
    .refine(
      (val) =>
        val === "" ||
        val.startsWith("data:image/jpeg;base64,") ||
        val.startsWith("data:image/png;base64,") ||
        val.startsWith("data:image/webp;base64,"),
      "Only PNG, JPG, or WebP images are allowed."
    )
    .optional(),
  visualFileName: z.string().max(120).optional(),
  telemetry: z.object({
    elapsedSeconds: z.number().min(0).max(86400),
    pasteCount: z.number().int().min(0).max(500),
    pastedChars: z.number().int().min(0).max(50000),
    totalChars: z.number().int().min(1).max(50000),
    tabSwitchCount: z.number().int().min(0).max(500),
    keystrokeCount: z.number().int().min(0).max(100000),
    defenseCancelCount: z.number().int().min(0).max(50).optional(),
    pastedSnippets: z.array(z.string().max(4000)).max(20).optional(),
  }),
  answers: z
    .array(
      z.object({
        questionId: z.string().min(1).max(20),
        question: z.string().min(1).max(1000),
        transcript: z.string().max(4000),
        inputMode: z.enum(["voice", "timed-typing"]),
        responseSeconds: z.number().min(0).max(120),
        timeLimitSeconds: z.number().min(5).max(120),
      })
    )
    .min(1)
    .max(5),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = EvaluateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid evaluation payload." },
        { status: 400 }
      );
    }

    let task = getTaskById(parsed.data.taskId);
    let customRoleId: string | null = null;
    if (!task) {
      const customRole = await getScreeningRoleById(parsed.data.taskId);
      if (customRole) {
        task = customRole.task;
        customRoleId = customRole.id;
      }
    }

    if (!task) {
      return NextResponse.json({ error: "Sandbox task not found." }, { status: 404 });
    }

    const piiResult = stripPii(parsed.data.submission);
    const shortId = crypto.randomBytes(2).toString("hex").toUpperCase();
    const candidateAlias = `Blind-${shortId}`;

    const effectiveLang = task.lang || parsed.data.lang || "en";
    // Scrub PII from pasted snippets too before storing/returning
    const sanitizedPastedSnippets = (parsed.data.telemetry.pastedSnippets || [])
      .map((s) => stripPii(s).sanitizedText.trim())
      .filter((s) => s.length >= 12)
      .slice(0, 10);

    const evaluation = await evaluateSubmissionAndDefense({
      task,
      sanitizedSubmission: piiResult.sanitizedText,
      answers: parsed.data.answers,
      telemetry: parsed.data.telemetry,
      piiRedactionCount: piiResult.totalRedactions,
      candidateAlias,
      lang: effectiveLang,
    });
    evaluation.pastedSnippets = sanitizedPastedSnippets;

    const verifiedToken = signVerifiedReport(evaluation);

    // If this is a live Recruiter Screening Role, persist into Supabase (or local DB)
    if (customRoleId) {
      const purpleScore =
        evaluation.rubricScores.find((r) => r.criterionId === "purple-fit")?.score ?? 3;

      await saveSubmission({
        id: `sub-${crypto.randomBytes(4).toString("hex")}`,
        roleId: customRoleId,
        blindAlias: candidateAlias,
        sanitizedSubmission: piiResult.sanitizedText,
        visualDataUrl: parsed.data.visualDataUrl || null,
        visualFileName: parsed.data.visualFileName || null,
        lockedContact: parsed.data.lockedContact?.trim() || "No contact provided",
        contactRevealed: false,
        evaluation: { ...evaluation, verifiedToken },
        defenseAnswers: parsed.data.answers,
        overallScore: evaluation.overallScore,
        authorshipScore: evaluation.authorship.score,
        purpleFitScore: purpleScore,
        createdAt: evaluation.evaluatedAt,
      });
    }

    return NextResponse.json({
      ...evaluation,
      verifiedToken,
      savedToRecruiterInbox: Boolean(customRoleId),
    });
  } catch (error) {
    console.error("Defense evaluate API error:", error);
    return NextResponse.json(
      { error: "Evaluation failed. Please try again." },
      { status: 500 }
    );
  }
}
