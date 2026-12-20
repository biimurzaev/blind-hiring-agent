import { NextResponse } from "next/server";
import { verifySignedReport } from "@/lib/verified-link";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token") || "";

  const result = verifySignedReport(token);
  if (!result.valid || !result.payload) {
    return NextResponse.json(
      { valid: false, reason: result.reason || "Invalid verification token." },
      { status: 400 }
    );
  }

  return NextResponse.json({
    valid: true,
    report: result.payload,
  });
}
