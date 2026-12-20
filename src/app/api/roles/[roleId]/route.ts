import { NextResponse } from "next/server";
import {
  getScreeningRoleById,
  isSupabaseConfigured,
  listSubmissionsForRole,
  verifyDashboardKey,
} from "@/lib/db";

export async function GET(
  request: Request,
  context: { params: Promise<{ roleId: string }> }
) {
  const { roleId } = await context.params;
  const role = await getScreeningRoleById(roleId);

  if (!role) {
    return NextResponse.json({ error: "Screening role not found." }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const providedKey = searchParams.get("key") || "";

  // Public candidate-safe response (never exposes dashboardKey or submissions)
  if (!providedKey) {
    return NextResponse.json({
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
    });
  }

  // Private recruiter dashboard response (strict constant-time key verification)
  if (!verifyDashboardKey(role.dashboardKey, providedKey)) {
    return NextResponse.json(
      { error: "Invalid recruiter dashboard key." },
      { status: 403 }
    );
  }

  const submissions = await listSubmissionsForRole(role.id);

  // Security & blind-hiring guarantee: never transmit lockedContact until revealed!
  const blindSafeSubmissions = submissions.map((s) => ({
    ...s,
    lockedContact: s.contactRevealed ? s.lockedContact : null,
  }));

  return NextResponse.json({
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
    submissions: blindSafeSubmissions,
    storageMode: isSupabaseConfigured() ? "supabase" : "local",
  });
}
