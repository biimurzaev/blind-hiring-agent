import { GoogleGenAI, Type } from "@google/genai";
import {
  DefenseAnswer,
  DefenseQuestion,
  EvaluationResult,
  LearningFeedback,
  RubricScoreItem,
  SandboxTask,
  WorkspaceTelemetry,
} from "./types";
import { computeAuthorshipBreakdown } from "./telemetry";

const MODEL_NAME = "gemini-3.5-flash-lite";

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

function extractKeyPhrases(text: string): string[] {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-*•\d.)\s]+/, "").trim())
    .filter((line) => {
      // Skip section headers like "1. Diagnosis:" or "Reel 1:"
      if (line.length < 28) return false;
      if (line.endsWith(":")) return false;
      return true;
    });

  if (lines.length === 0) {
    return [text.slice(0, 95).trim() || "your proposed plan"];
  }
  return lines.slice(0, 3).map((l) => (l.length > 95 ? `${l.slice(0, 92)}...` : l));
}

function buildFallbackDefenseQuestions(
  task: SandboxTask,
  sanitizedSubmission: string,
  lang: "en" | "ru" = "en"
): DefenseQuestion[] {
  const quotes = extractKeyPhrases(sanitizedSubmission);
  const firstQuote = quotes[0] || (lang === "ru" ? "ваше главное решение" : "your main choice");
  const secondQuote = quotes[1] || (lang === "ru" ? "ваш второй шаг" : "your second step");
  const thirdQuote = quotes[2] || (lang === "ru" ? "ваш план действий" : "your action plan");

  if (lang === "ru") {
    return [
      {
        id: "q1",
        targetQuote: firstQuote,
        question: `Вы предложили: «${firstQuote}». Почему именно такой шаг, а не более простой или привычный вариант?`,
        timeLimitSeconds: 60,
      },
      {
        id: "q2",
        targetQuote: secondQuote,
        question: `По идее «${secondQuote}»: что здесь может пойти не так в первую неделю, и как вы это сразу заметите?`,
        timeLimitSeconds: 60,
      },
      {
        id: "q3",
        targetQuote: thirdQuote,
        question: `Если руководитель урежет вам время или ресурсы вдвое, какую часть вашего плана вы точно оставите и почему?`,
        timeLimitSeconds: 60,
      },
    ];
  }

  return [
    {
      id: "q1",
      targetQuote: firstQuote,
      question: `You proposed "${firstQuote}". Why this move instead of a simpler or more standard approach?`,
      timeLimitSeconds: 60,
    },
    {
      id: "q2",
      targetQuote: secondQuote,
      question: `Looking at "${secondQuote}": what is the biggest risk that could make this flop in week 1, and how would you catch it early?`,
      timeLimitSeconds: 60,
    },
    {
      id: "q3",
      targetQuote: thirdQuote,
      question: `If your manager cut your time or budget in half on "${task.title}", which part of your plan would you keep no matter what, and why?`,
      timeLimitSeconds: 60,
    },
  ];
}

export async function generateDefenseQuestions(
  task: SandboxTask,
  sanitizedSubmission: string,
  lang: "en" | "ru" = task.lang || "en",
  retryAttempt = 0
): Promise<{ questions: DefenseQuestion[]; usedLiveGemini: boolean }> {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      questions: buildFallbackDefenseQuestions(task, sanitizedSubmission, lang),
      usedLiveGemini: false,
    };
  }

  try {
    const languageInstruction =
      lang === "ru"
        ? "IMPORTANT: Write ALL questions and targetQuotes strictly in natural, clear RUSSIAN."
        : "Write ALL questions and targetQuotes in plain, clear English.";

    const retryInstruction =
      retryAttempt > 0
        ? `ANTI-CHEAT RETRY ALERT (Attempt #${retryAttempt + 1}): This candidate previously exited mid-defense after seeing a question. You MUST probe 3 COMPLETELY DIFFERENT parts/angles of their submission with fresh, unexpected 'What if?' curveballs!`
        : "";

    const prompt = `You are a sharp, practical hiring manager having a quick 3-minute follow-up chat with a candidate about their 30-minute task answer.

${languageInstruction}
${retryInstruction}

STRICT RULES FOR GREAT, NON-VAGUE QUESTIONS:
1. NEVER quote a section heading or template label (like "1. Diagnosis:" or "Reel 1:"). Pick a SPECIFIC concrete idea, action, channel, or decision the candidate actually wrote.
2. Ask natural, direct, down-to-earth questions a real manager would ask over coffee:
   - Question 1: Ask WHY they picked [specific idea from their text] instead of a concrete practical alternative.
   - Question 2: Challenge ONE concrete weak spot or real-world risk in [another specific idea from their text] ("What if X happens?").
   - Question 3: Give a concrete real-world twist ("If budget/time is cut in half or [specific obstacle], which part of your plan stays and why?").
3. Keep each question short (1 sentence, max 22 words), crystal clear, and free of corporate buzzwords.

TASK: ${task.title} (${task.role})
SCENARIO: ${task.scenario}
CONSTRAINTS: ${task.constraints.join(" | ")}

ANONYMIZED CANDIDATE SUBMISSION:
"""
${sanitizedSubmission.slice(0, 4000)}
"""

Generate EXACTLY 3 sharp, concrete follow-up questions.`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseJsonSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  targetQuote: {
                    type: Type.STRING,
                    description: "Short exact phrase (max 15 words) from the candidate submission.",
                  },
                  question: {
                    type: Type.STRING,
                    description: "Sharp, plain-English 1-2 sentence follow-up question.",
                  },
                },
                required: ["targetQuote", "question"],
              },
            },
          },
          required: ["questions"],
        },
      },
    });

    if (response.text) {
      const parsed = JSON.parse(response.text) as {
        questions?: { targetQuote: string; question: string }[];
      };
      if (Array.isArray(parsed.questions) && parsed.questions.length >= 2) {
        return {
          questions: parsed.questions.slice(0, 3).map((q, idx) => ({
            id: `q${idx + 1}`,
            targetQuote: q.targetQuote,
            question: q.question,
            timeLimitSeconds: 60,
          })),
          usedLiveGemini: true,
        };
      }
    }
  } catch (error) {
    console.error("Gemini DefenseQuestion generation failed, using fallback:", error);
  }

  return {
    questions: buildFallbackDefenseQuestions(task, sanitizedSubmission, lang),
    usedLiveGemini: false,
  };
}

function buildFallbackEvaluation(
  task: SandboxTask,
  sanitizedSubmission: string,
  answers: DefenseAnswer[],
  telemetry: WorkspaceTelemetry,
  piiRedactionCount: number,
  candidateAlias: string
): EvaluationResult {
  const submissionWords = sanitizedSubmission.trim().split(/\s+/).filter(Boolean).length;
  const hasNumbers = /\d/.test(sanitizedSubmission);
  const avgAnswerWords =
    answers.length > 0
      ? answers.reduce(
          (sum, a) => sum + a.transcript.trim().split(/\s+/).filter(Boolean).length,
          0
        ) / answers.length
      : 0;

  // Check if defense answers actually mention concrete terms/numbers from the submission
  const submissionTokens = new Set(
    sanitizedSubmission
      .toLowerCase()
      .replace(/[^a-z0-9$%\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 4)
  );
  const answerText = answers.map((a) => a.transcript.toLowerCase()).join(" ");
  let overlapCount = 0;
  for (const token of submissionTokens) {
    if (answerText.includes(token)) overlapCount += 1;
  }

  const pasteRatio = telemetry.totalChars > 0 ? telemetry.pastedChars / telemetry.totalChars : 0;

  // Estimate defense consistency (0-100)
  let defenseConsistency = 55;
  if (avgAnswerWords >= 18) defenseConsistency += 20;
  else if (avgAnswerWords < 8) defenseConsistency -= 25;

  if (overlapCount >= 6) defenseConsistency += 18;
  else if (overlapCount >= 3) defenseConsistency += 8;
  else defenseConsistency -= 15;

  if (pasteRatio > 0.7 && avgAnswerWords < 14) {
    defenseConsistency -= 20;
  }
  defenseConsistency = Math.max(15, Math.min(98, defenseConsistency));

  const authorship = computeAuthorshipBreakdown(telemetry, answers, defenseConsistency);

  const baseRubric = submissionWords >= 120 && hasNumbers ? 3 : submissionWords >= 60 ? 2 : 1;
  const bonusPoint = authorship.score >= 75 && hasNumbers ? 1 : 0;

  const rubricScores: RubricScoreItem[] = task.rubric.map((criterion, index) => {
    const score = Math.min(
      criterion.maxScore,
      Math.max(1, baseRubric + (index % 2 === 0 ? bonusPoint : 0))
    );
    return {
      criterionId: criterion.id,
      label: criterion.label,
      score,
      maxScore: criterion.maxScore,
      rationale:
        score >= 3
          ? `Addressed "${criterion.label}" with concrete tradeoffs and clear logic.`
          : `Needs more concrete numbers or tighter constraint handling on "${criterion.label}".`,
    };
  });

  const totalRubric = rubricScores.reduce((sum, r) => sum + r.score, 0);
  const maxRubric = rubricScores.reduce((sum, r) => sum + r.maxScore, 0);
  const rubricPercent = Math.round((totalRubric / Math.max(maxRubric, 1)) * 100);

  // Cap overall score when heavy copy-paste / AI-copy risk is detected
  const overallScore =
    authorship.verdict === "High AI-Copy Risk"
      ? Math.min(rubricPercent, 42)
      : authorship.verdict === "Needs Manual Review"
        ? Math.min(Math.round(rubricPercent * 0.75 + authorship.score * 0.25), 68)
        : Math.round(rubricPercent * 0.75 + authorship.score * 0.25);

  const learningFeedback: LearningFeedback = {
    strengths: [
      hasNumbers
        ? "Used concrete figures/constraints rather than vague advice."
        : "Organized the response into clear sections for a hiring manager.",
      authorship.score >= 75
        ? "Defended your own reasoning confidently under the 90-second clock."
        : "Completed the timed defense prompt under pressure.",
    ],
    improvements: [
      "Explicitly name the #1 metric you will check after 48 hours to prove your decision worked.",
      authorship.score < 75
        ? "Draft directly in your own words inside the workspace so your live defense naturally matches your written plan."
        : "State one clear fallback plan if your primary assumption breaks by 20%.",
    ],
    nextPracticeExercise: `Take your "${task.title}" plan and cut the available budget/time in half—write a 4-bullet survival version in 5 minutes without external tools.`,
    encouragementNote:
      "Your problem-solving logic was evaluated strictly on merit with all personal details stripped and zero penalty for non-native English phrasing.",
  };

  return {
    candidateAlias,
    taskId: task.id,
    taskTitle: task.title,
    overallScore,
    rubricScores,
    authorship,
    defenseSummary:
      authorship.verdict === "Verified Human Author"
        ? "Candidate consistently defended their specific numbers and tradeoffs during the timed oral interrogation."
        : authorship.verdict === "High AI-Copy Risk"
          ? "Major mismatch between polished written submission and vague timed defense responses alongside copy-paste signals."
          : "Candidate answered defense questions partially; recommend a brief human follow-up on budget/tradeoff math.",
    learningFeedback,
    piiRedactionCount,
    usedLiveGemini: false,
    evaluatedAt: new Date().toISOString(),
  };
}

export async function evaluateSubmissionAndDefense(params: {
  task: SandboxTask;
  sanitizedSubmission: string;
  answers: DefenseAnswer[];
  telemetry: WorkspaceTelemetry;
  piiRedactionCount: number;
  candidateAlias: string;
  lang?: "en" | "ru";
}): Promise<EvaluationResult> {
  const { task, sanitizedSubmission, answers, telemetry, piiRedactionCount, candidateAlias } = params;
  const lang = params.lang || task.lang || "en";
  const ai = getGeminiClient();

  if (!ai) {
    return buildFallbackEvaluation(
      task,
      sanitizedSubmission,
      answers,
      telemetry,
      piiRedactionCount,
      candidateAlias
    );
  }

  try {
    const rubricText = task.rubric
      .map((r) => `- ${r.id} (${r.label}, 1-${r.maxScore}): ${r.description}`)
      .join("\n");

    const qaText = answers
      .map(
        (a, i) =>
          `Q${i + 1} (${a.responseSeconds}s / ${a.timeLimitSeconds}s via ${a.inputMode}): ${a.question}\nAnswer: ${a.transcript || "[No answer provided]"}`
      )
      .join("\n\n");

    const languageInstruction =
      lang === "ru"
        ? "IMPORTANT: Write defenseSummary, all rubric rationales, and ALL learningFeedback fields strictly in natural, supportive RUSSIAN."
        : "Write defenseSummary, all rubric rationales, and all learningFeedback fields in plain, supportive English.";

    const prompt = `You are a fair, meritocratic Blind Hiring Evaluator & Mentor Agent.

${languageInstruction}

CRITICAL EVALUATION PHILOSOPHY:
1. We are NOT testing memorized corporate metrics or native-English polish — we are seeing HOW THE CANDIDATE THINKS and WHY they made their choices. Plain, honest common-sense reasoning ("keep volunteers on-site to greet guests and order delivery online") scores HIGHER than slick buzzwords!
2. Evaluate whether the candidate's timed live defense answers actually explain the WHY behind their written choices (defenseConsistencyScore from 0 to 100). If the written submission is slick/buzzwordy but the timed defense is vague, generic, or contradicts the text, score defenseConsistencyScore below 35.
3. Provide constructive, respectful, actionable mentor feedback so EVERY candidate learns something valuable even if not shortlisted.

TASK: ${task.title} (${task.role})
SCENARIO: ${task.scenario}
CONSTRAINTS: ${task.constraints.join(" | ")}

RUBRIC CRITERIA (score each 1 to 4):
${rubricText}

ANONYMIZED SUBMISSION:
"""
${sanitizedSubmission.slice(0, 4000)}
"""

TIMED 90-SECOND DEFENSE TRANSCRIPTS:
"""
${qaText}
"""`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseJsonSchema: {
          type: Type.OBJECT,
          properties: {
            defenseConsistencyScore: {
              type: Type.INTEGER,
              description: "0 to 100 score of how convincingly the timed defense proves true authorship.",
            },
            defenseSummary: {
              type: Type.STRING,
              description: "1-2 sentence plain-English summary of the candidate's live defense.",
            },
            rubricScores: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  criterionId: { type: Type.STRING },
                  score: { type: Type.INTEGER },
                  rationale: { type: Type.STRING },
                },
                required: ["criterionId", "score", "rationale"],
              },
            },
            learningFeedback: {
              type: Type.OBJECT,
              properties: {
                strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
                nextPracticeExercise: { type: Type.STRING },
                encouragementNote: { type: Type.STRING },
              },
              required: ["strengths", "improvements", "nextPracticeExercise", "encouragementNote"],
            },
          },
          required: [
            "defenseConsistencyScore",
            "defenseSummary",
            "rubricScores",
            "learningFeedback",
          ],
        },
      },
    });

    if (response.text) {
      const parsed = JSON.parse(response.text) as {
        defenseConsistencyScore: number;
        defenseSummary: string;
        rubricScores: { criterionId: string; score: number; rationale: string }[];
        learningFeedback: LearningFeedback;
      };

      const authorship = computeAuthorshipBreakdown(
        telemetry,
        answers,
        parsed.defenseConsistencyScore
      );

      const mappedRubric: RubricScoreItem[] = task.rubric.map((criterion) => {
        const found = parsed.rubricScores.find((r) => r.criterionId === criterion.id);
        const clampedScore = Math.max(
          1,
          Math.min(criterion.maxScore, Math.round(found?.score ?? 2))
        );
        return {
          criterionId: criterion.id,
          label: criterion.label,
          score: clampedScore,
          maxScore: criterion.maxScore,
          rationale: found?.rationale || "Evaluated against rubric constraints.",
        };
      });

      const totalRubric = mappedRubric.reduce((sum, r) => sum + r.score, 0);
      const maxRubric = mappedRubric.reduce((sum, r) => sum + r.maxScore, 0);
      const rubricPercent = Math.round((totalRubric / Math.max(maxRubric, 1)) * 100);

      const overallScore =
        authorship.verdict === "High AI-Copy Risk"
          ? Math.min(rubricPercent, 40)
          : authorship.verdict === "Needs Manual Review"
            ? Math.min(Math.round(rubricPercent * 0.75 + authorship.score * 0.25), 68)
            : Math.round(rubricPercent * 0.75 + authorship.score * 0.25);

      return {
        candidateAlias,
        taskId: task.id,
        taskTitle: task.title,
        overallScore,
        rubricScores: mappedRubric,
        authorship,
        defenseSummary: parsed.defenseSummary,
        learningFeedback: parsed.learningFeedback,
        piiRedactionCount,
        usedLiveGemini: true,
        evaluatedAt: new Date().toISOString(),
      };
    }
  } catch (error) {
    console.error("Gemini evaluation failed, using fallback:", error);
  }

  return buildFallbackEvaluation(
    task,
    sanitizedSubmission,
    answers,
    telemetry,
    piiRedactionCount,
    candidateAlias
  );
}
