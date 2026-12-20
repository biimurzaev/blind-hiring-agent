import { NextResponse } from "next/server";
import { z } from "zod";
import { getTaskById } from "@/lib/tasks";
import { getScreeningRoleById } from "@/lib/db";
import { stripPii } from "@/lib/pii-stripper";
import { generateDefenseQuestions } from "@/lib/gemini";

const RequestSchema = z.object({
  taskId: z.string().min(1).max(80),
  submission: z
    .string()
    .min(30, "Please write at least 30 characters before starting your defense.")
    .max(12000),
  lang: z.enum(["en", "ru"]).optional(),
  retryAttempt: z.number().int().min(0).max(20).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = RequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid submission payload." },
        { status: 400 }
      );
    }

    let task = getTaskById(parsed.data.taskId);
    if (!task) {
      const customRole = await getScreeningRoleById(parsed.data.taskId);
      task = customRole?.task;
    }

    if (!task) {
      return NextResponse.json({ error: "Sandbox task not found." }, { status: 404 });
    }

    const piiResult = stripPii(parsed.data.submission);
    const effectiveLang = task.lang || parsed.data.lang || "en";
    const { questions, usedLiveGemini } = await generateDefenseQuestions(
      task,
      piiResult.sanitizedText,
      effectiveLang,
      parsed.data.retryAttempt ?? 0
    );

    return NextResponse.json({
      sanitizedSubmission: piiResult.sanitizedText,
      piiResult,
      questions,
      usedLiveGemini,
    });
  } catch (error) {
    console.error("Defense questions API error:", error);
    return NextResponse.json(
      { error: "Could not generate defense questions. Please try again." },
      { status: 500 }
    );
  }
}
