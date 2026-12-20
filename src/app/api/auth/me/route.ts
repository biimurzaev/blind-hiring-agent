import { NextResponse } from "next/server";
import { getCurrentRecruiter } from "@/lib/auth";
import { isSupabaseConfigured, listRolesByOwner } from "@/lib/db";

export async function GET() {
  const user = await getCurrentRecruiter();
  if (!user) {
    return NextResponse.json({ user: null, roles: [] });
  }

  const roles = await listRolesByOwner(user.id);
  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      companyName: user.companyName,
    },
    roles: roles.map((r) => ({
      id: r.id,
      roleTitle: r.roleTitle,
      companyLabel: r.companyLabel,
      deliverableFormat: r.deliverableFormat,
      dashboardKey: r.dashboardKey,
      submissionCount: r.submissionCount,
      verifiedCount: r.verifiedCount,
      createdAt: r.createdAt,
    })),
    storageMode: isSupabaseConfigured() ? "supabase" : "local",
  });
}
