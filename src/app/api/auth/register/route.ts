import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createRecruiter, getRecruiterByEmail } from "@/lib/db";
import {
  createSessionToken,
  getSessionCookieOptions,
  hashPassword,
} from "@/lib/auth";

const RegisterSchema = z.object({
  email: z.string().email("Please enter a valid email address.").max(120),
  companyName: z.string().min(1, "Please enter your company or team name.").max(80),
  password: z.string().min(6, "Password must be at least 6 characters.").max(128),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid registration form." },
        { status: 400 }
      );
    }

    const existing = await getRecruiterByEmail(parsed.data.email);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists. Try signing in instead." },
        { status: 409 }
      );
    }

    const id = `rec-${crypto.randomBytes(6).toString("hex")}`;
    const email = parsed.data.email.trim().toLowerCase();
    const companyName = parsed.data.companyName.trim();

    await createRecruiter({
      id,
      email,
      companyName,
      passwordHash: hashPassword(parsed.data.password),
      createdAt: new Date().toISOString(),
    });

    const token = createSessionToken({ id, email, companyName });
    const response = NextResponse.json({
      user: { id, email, companyName },
    });
    response.cookies.set({ ...getSessionCookieOptions(), value: token });
    return response;
  } catch (error) {
    console.error("Register API error:", error);
    const detail = error instanceof Error ? error.message : "";
    return NextResponse.json(
      {
        error: detail.startsWith("Supabase")
          ? detail
          : "Could not create account. Please try again.",
      },
      { status: 500 }
    );
  }
}
