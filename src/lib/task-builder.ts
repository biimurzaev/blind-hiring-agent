import crypto from "node:crypto";
import { GoogleGenAI, Type } from "@google/genai";
import { DeliverableFormat, SandboxTask, ScreeningRoleRecord } from "./types";

const MODEL_NAME = "gemini-3.5-flash-lite";

export interface BuildRoleInput {
  companyLabel: string;
  roleTitle: string;
  deliverableFormat: DeliverableFormat;
  purpleStyle: string;
  dealbreakers: string;
  tuesdayHeadache: string;
  lang?: "en" | "ru";
}

function slugify(input: string): string {
  const clean = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 28);
  const suffix = crypto.randomBytes(3).toString("hex");
  return `${clean || "role"}-${suffix}`;
}

function buildFallbackCustomTask(roleId: string, input: BuildRoleInput): SandboxTask {
  const lang = input.lang || "en";
  if (lang === "ru") {
    return {
      id: roleId,
      title: `${input.roleTitle} — 30-минутный учебный кейс`,
      role: input.roleTitle,
      category: "Custom",
      durationMinutes: 30,
      difficulty: "Entry / Intern",
      nonCommercialBadge: "Учебный сценарий — ноль бесплатной работы",
      deliverableFormat: input.deliverableFormat,
      purpleStyle: input.purpleStyle,
      dealbreakers: input.dealbreakers,
      lang: "ru",
      scenario: `Вы подключаетесь к вымышленной небольшой команде («KyrgyzCraft Studio»), где сегодня случилась такая ситуация: «${input.tuesdayHeadache}». Сценарий вымышленный — ваша работа используется только для оценки вашего хода мыслей.`,
      constraints: [
        "Лимит 30 минут — пишите по делу, простыми словами.",
        `Стиль мышления команды: ${input.purpleStyle}.`,
        `Чего избегать: ${input.dealbreakers}.`,
      ],
      deliverablePrompt:
        "Напишите короткий план из 3 частей: (1) Что главное в этой ситуации, (2) Ваши конкретные шаги и ПОЧЕМУ вы выбрали именно их, и (3) Запасной план, если времени или бюджета станет на 20% меньше.",
      starterTemplate: `1. Что главное в этой ситуации:
- 

2. Мои шаги и ПОЧЕМУ я решил(а) именно так:
- 

3. Запасной план (если ресурсов станет на 20% меньше):
- `,
      rubric: [
        {
          id: "core-problem-solving",
          label: "Практическое решение",
          description: `Реалистично и понятно решает задачу роли «${input.roleTitle}».`,
          maxScore: 4,
        },
        {
          id: "purple-fit",
          label: "Совпадение со стилем команды",
          description: `Соответствует стилю «${input.purpleStyle}» и избегает «${input.dealbreakers}».`,
          maxScore: 4,
        },
        {
          id: "constraint-realism",
          label: "Здравый смысл и реализм",
          description: "Учитывает ограничения небольшой команды без выдуманных ресурсов.",
          maxScore: 4,
        },
        {
          id: "logic-clarity",
          label: "Ясность аргументации («Почему»)",
          description: "Чётко объясняет логику своих решений простыми словами.",
          maxScore: 4,
        },
      ],
    };
  }

  const formatInstruction =
    input.deliverableFormat === "visual"
      ? "Attach 1 sample visual/photo/mockup (PNG/JPG/WebP, max 4MB) that reflects your creative direction, plus write a short 3-part breakdown of your choices."
      : input.deliverableFormat === "link-breakdown"
        ? "Include 1 short sample link (optional) and write a 3-part operational breakdown of how you execute this under tight deadlines."
        : "Write a concise, practical 3-part action plan with concrete tradeoffs (no corporate fluff).";

  return {
    id: roleId,
    title: `${input.roleTitle} — 30-Min Fictional Sandbox`,
    role: input.roleTitle,
    category: "Custom",
    durationMinutes: 30,
    difficulty: "Entry / Intern",
    nonCommercialBadge: "AI-Fictionalized Non-Commercial Sandbox — Zero Free Labor",
    deliverableFormat: input.deliverableFormat,
    purpleStyle: input.purpleStyle,
    dealbreakers: input.dealbreakers,
    lang: "en",
    scenario: `You are stepping in for a fictional growing team ('KyrgyzCraft Studio') facing this exact Tuesday problem: "${input.tuesdayHeadache}". Everything in this scenario is fictionalized so your submission can never be used as unpaid production work.`,
    constraints: [
      "Strict 30-minute timebox — keep your response crisp, practical, and realistic for a small team.",
      `Team Thinking Style ("Purple Fit"): ${input.purpleStyle}.`,
      `Avoid these dealbreakers: ${input.dealbreakers}.`,
    ],
    deliverablePrompt: `${formatInstruction} Cover: (1) Your immediate diagnosis of the problem, (2) Your concrete step-by-step execution plan with tradeoffs, and (3) How you would handle a last-minute 20% cut in time or budget.`,
    starterTemplate: `1. Diagnosis (What really matters first):
- 

2. Concrete Execution Plan & Tradeoffs:
- 

3. Backup Move (If time/budget drops 20%):
- `,
    rubric: [
      {
        id: "core-problem-solving",
        label: "Core Role Execution",
        description: `Solves the core "${input.roleTitle}" headache with realistic, hands-on steps.`,
        maxScore: 4,
      },
      {
        id: "purple-fit",
        label: "Team Thinking Style (Purple Fit)",
        description: `Matches the team's desired style: "${input.purpleStyle}" and avoids "${input.dealbreakers}".`,
        maxScore: 4,
      },
      {
        id: "constraint-realism",
        label: "30-Min & Small-Team Realism",
        description: "Respects tight time/budget constraints without inventing impossible resources.",
        maxScore: 4,
      },
      {
        id: "logic-clarity",
        label: "Clear Reasoning (Non-Native Fair)",
        description: "Clear cause-and-effect thinking regardless of native English polish.",
        maxScore: 4,
      },
    ],
  };
}

export async function generateCustomScreeningRole(
  input: BuildRoleInput
): Promise<{ role: ScreeningRoleRecord; usedLiveGemini: boolean }> {
  const roleId = slugify(input.roleTitle);
  const dashboardKey = crypto.randomBytes(12).toString("hex");
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  let task: SandboxTask | null = null;
  let usedLiveGemini = false;

  const lang = input.lang || "en";

  if (apiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const langInstruction =
        lang === "ru"
          ? "CRITICAL: Write ALL fields (title, scenario, constraints, deliverablePrompt, starterTemplate, rubric labels & descriptions) strictly in natural, clear RUSSIAN."
          : "Write all fields in plain, clear English.";
      const prompt = `You are a fair, anti-exploitation Recruiter Task Builder Agent.
${langInstruction}
A founder/recruiter wants to screen interns or junior candidates for:
- Role: ${input.roleTitle}
- Deliverable Format: ${input.deliverableFormat}
- Team Thinking Style (what makes them say YES): ${input.purpleStyle}
- Dealbreakers (what makes them say NO): ${input.dealbreakers}
- Typical Tuesday Headache: ${input.tuesdayHeadache}

Convert this into a FICTIONAL, NON-COMMERCIAL 30-minute sandbox micro-task that tests HOW the applicant thinks and WHY they make their choices (NOT memorized corporate metrics or high-end jargon).
One of the 4 rubric items MUST have id "purple-fit".`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseJsonSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              scenario: { type: Type.STRING },
              constraints: { type: Type.ARRAY, items: { type: Type.STRING } },
              deliverablePrompt: { type: Type.STRING },
              starterTemplate: { type: Type.STRING },
              rubric: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    label: { type: Type.STRING },
                    description: { type: Type.STRING },
                  },
                  required: ["id", "label", "description"],
                },
              },
            },
            required: [
              "title",
              "scenario",
              "constraints",
              "deliverablePrompt",
              "starterTemplate",
              "rubric",
            ],
          },
        },
      });

      if (response.text) {
        const parsed = JSON.parse(response.text) as {
          title: string;
          scenario: string;
          constraints: string[];
          deliverablePrompt: string;
          starterTemplate: string;
          rubric: { id: string; label: string; description: string }[];
        };
        if (parsed.title && parsed.scenario && Array.isArray(parsed.rubric) && parsed.rubric.length >= 3) {
          task = {
            id: roleId,
            title: parsed.title,
            role: input.roleTitle,
            category: "Custom",
            durationMinutes: 30,
            difficulty: "Entry / Intern",
            nonCommercialBadge:
              lang === "ru"
                ? "Учебный сценарий — ноль бесплатной работы"
                : "Fictionalized Non-Commercial Sandbox — Zero Free Labor",
            deliverableFormat: input.deliverableFormat,
            purpleStyle: input.purpleStyle,
            dealbreakers: input.dealbreakers,
            lang,
            scenario: parsed.scenario,
            constraints: parsed.constraints.slice(0, 4),
            deliverablePrompt: parsed.deliverablePrompt,
            starterTemplate: parsed.starterTemplate,
            rubric: parsed.rubric.slice(0, 4).map((r) => ({
              id: r.id,
              label: r.label,
              description: r.description,
              maxScore: 4,
            })),
          };
          usedLiveGemini = true;
        }
      }
    } catch (error) {
      console.error("Gemini Task Builder failed, using fallback:", error);
    }
  }

  if (!task) {
    task = buildFallbackCustomTask(roleId, input);
  }

  const role: ScreeningRoleRecord = {
    id: roleId,
    dashboardKey,
    companyLabel: input.companyLabel.trim() || "Hiring Team",
    roleTitle: input.roleTitle.trim(),
    category: "Custom",
    deliverableFormat: input.deliverableFormat,
    purpleStyle: input.purpleStyle.trim(),
    dealbreakers: input.dealbreakers.trim(),
    task,
    createdAt: new Date().toISOString(),
  };

  return { role, usedLiveGemini };
}
