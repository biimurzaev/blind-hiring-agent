import { NextResponse } from "next/server";
import { z } from "zod";
import { generateCustomScreeningRole } from "@/lib/task-builder";
import { saveScreeningRole } from "@/lib/db";
import { getCurrentRecruiter } from "@/lib/auth";

const CreateRoleSchema = z.object({
  companyLabel: z.string().min(1, "Enter your team or project name.").max(80),
  roleTitle: z.string().min(2, "Enter the role title.").max(80),
  deliverableFormat: z.enum(["written", "visual", "link-breakdown"]),
  purpleStyle: z
    .string()
    .min(5, "Describe the thinking style you want (your 'Purple Fit').")
    .max(500),
  dealbreakers: z.string().min(3, "Add at least one dealbreaker to avoid.").max(500),
  tuesdayHeadache: z
    .string()
    .min(10, "Describe a typical Tuesday problem for this role.")
    .max(1200),
  lang: z.enum(["en", "ru"]).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = CreateRoleSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid role builder form." },
        { status: 400 }
      );
    }

    const currentRecruiter = await getCurrentRecruiter();
    const { role, usedLiveGemini } = await generateCustomScreeningRole(parsed.data);
    if (currentRecruiter) {
      role.ownerId = currentRecruiter.id;
    }
    const { storageMode } = await saveScreeningRole(role);

    return NextResponse.json({
      roleId: role.id,
      dashboardKey: role.dashboardKey,
      candidatePath: `/apply/${role.id}`,
      dashboardPath: `/dashboard/${role.id}?key=${encodeURIComponent(role.dashboardKey)}`,
      role: {
        id: role.id,
        companyLabel: role.companyLabel,
        roleTitle: role.roleTitle,
        deliverableFormat: role.deliverableFormat,
        purpleStyle: role.purpleStyle,
        dealbreakers: role.dealbreakers,
        task: role.task,
        createdAt: role.createdAt,
      },
      usedLiveGemini,
      storageMode,
    });
  } catch (error) {
    console.error("Create role API error:", error);
    const detail = error instanceof Error ? error.message : "Unknown error";
    const safeDetail = detail.startsWith("Supabase")
      ? detail
      : "Could not build custom screening role. Please try again.";
    return NextResponse.json({ error: safeDetail }, { status: 500 });
  }
}
