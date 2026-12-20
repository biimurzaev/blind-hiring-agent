import { NextResponse } from "next/server";
import {
  getScreeningRoleById,
  isSupabaseConfigured,
  listSubmissionsForRole,
  verifyDashboardKey,
} from "@/lib/db";
import { getCurrentRecruiter } from "@/lib/auth";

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
  const wantDashboard = searchParams.get("mode") === "dashboard" || Boolean(providedKey);

  // Public candidate-safe response (never exposes dashboardKey or submissions)
  if (!wantDashboard) {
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

  // Private recruiter dashboard response: allowed if logged-in owner OR valid secret key
  const currentRecruiter = await getCurrentRecruiter();
  const isOwner = Boolean(currentRecruiter && role.ownerId && currentRecruiter.id === role.ownerId);
  const hasValidKey = Boolean(providedKey && verifyDashboardKey(role.dashboardKey, providedKey));

  if (!isOwner && !hasValidKey) {
    return NextResponse.json(
      { error: "Invalid recruiter dashboard key or account access." },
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
