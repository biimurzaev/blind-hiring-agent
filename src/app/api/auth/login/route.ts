import { NextResponse } from "next/server";
import { z } from "zod";
import { getRecruiterByEmail } from "@/lib/db";
import {
  createSessionToken,
  getSessionCookieOptions,
  verifyPassword,
} from "@/lib/auth";

const LoginSchema = z.object({
  email: z.string().email("Please enter a valid email address.").max(120),
  password: z.string().min(1, "Please enter your password.").max(128),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid login credentials." },
        { status: 400 }
      );
    }

    const recruiter = await getRecruiterByEmail(parsed.data.email);
    if (!recruiter || !verifyPassword(parsed.data.password, recruiter.passwordHash)) {
      return NextResponse.json(
        { error: "Incorrect email or password." },
        { status: 401 }
      );
    }

    const token = createSessionToken({
      id: recruiter.id,
      email: recruiter.email,
      companyName: recruiter.companyName,
    });

    const response = NextResponse.json({
      user: {
        id: recruiter.id,
        email: recruiter.email,
        companyName: recruiter.companyName,
      },
    });
    response.cookies.set({ ...getSessionCookieOptions(), value: token });
    return response;
  } catch (error) {
    console.error("Login API error:", error);
    return NextResponse.json(
      { error: "Sign in failed. Please try again." },
      { status: 500 }
    );
  }
}
