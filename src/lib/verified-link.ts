import crypto from "node:crypto";
import { EvaluationResult } from "./types";

const DEFAULT_DEV_SECRET = "blindproof-local-dev-signing-secret-change-in-prod";

function getSigningSecret(): string {
  return process.env.VERIFIED_LINK_SECRET || DEFAULT_DEV_SECRET;
}

export type VerifiedLinkPayload = Omit<EvaluationResult, "verifiedToken">;

/**
 * Signs an evaluation summary with HMAC-SHA256 so candidates can share a
 * tamper-evident "Verified Blind Defense Link" on their CV / LinkedIn / hh.kg
 * without requiring a paid database.
 */
export function signVerifiedReport(evaluation: EvaluationResult): string {
  const { verifiedToken: _omit, ...payload } = evaluation;
  void _omit;

  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encodedPayload)
    .digest("base64url");

  return `${encodedPayload}.${signature}`;
}

export function verifySignedReport(token: string): {
  valid: boolean;
  payload: VerifiedLinkPayload | null;
  reason?: string;
} {
  if (!token || typeof token !== "string" || !token.includes(".")) {
    return { valid: false, payload: null, reason: "Malformed verification token." };
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return { valid: false, payload: null, reason: "Invalid token structure." };
  }

  const [encodedPayload, providedSig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encodedPayload)
    .digest("base64url");

  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");

  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return {
      valid: false,
      payload: null,
      reason: "Signature mismatch — this report link was modified or tampered with.",
    };
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    ) as VerifiedLinkPayload;
    return { valid: true, payload: parsed };
  } catch {
    return { valid: false, payload: null, reason: "Corrupted payload." };
  }
}
