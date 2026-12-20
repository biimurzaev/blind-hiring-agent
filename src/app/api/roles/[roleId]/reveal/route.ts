import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getScreeningRoleById,
  revealSubmissionContact,
  verifyDashboardKey,
} from "@/lib/db";
import { getCurrentRecruiter } from "@/lib/auth";

const RevealSchema = z.object({
  dashboardKey: z.string().max(128).optional(),
  submissionId: z.string().min(1).max(80),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ roleId: string }> }
) {
  try {
    const { roleId } = await context.params;
    const body = await request.json();
    const parsed = RevealSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid reveal request." }, { status: 400 });
    }

    const role = await getScreeningRoleById(roleId);
    if (!role) {
      return NextResponse.json({ error: "Screening role not found." }, { status: 404 });
    }

    const currentRecruiter = await getCurrentRecruiter();
    const isOwner = Boolean(currentRecruiter && role.ownerId && currentRecruiter.id === role.ownerId);
    const hasValidKey = Boolean(
      parsed.data.dashboardKey && verifyDashboardKey(role.dashboardKey, parsed.data.dashboardKey)
    );

    if (!isOwner && !hasValidKey) {
      return NextResponse.json({ error: "Unauthorized recruiter access." }, { status: 403 });
    }

    const updated = await revealSubmissionContact(role.id, parsed.data.submissionId);
    if (!updated) {
      return NextResponse.json({ error: "Submission not found." }, { status: 404 });
    }

    return NextResponse.json({
      submissionId: updated.id,
      blindAlias: updated.blindAlias,
      contactRevealed: true,
      lockedContact: updated.lockedContact,
    });
  } catch (error) {
    console.error("Reveal contact API error:", error);
    return NextResponse.json(
      { error: "Could not reveal contact." },
      { status: 500 }
    );
  }
}
