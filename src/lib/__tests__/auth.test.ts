import { describe, it, expect } from "vitest";
import {
  hashPassword,
  verifyPassword,
  createSessionToken,
  verifySessionToken,
} from "../auth";

describe("Recruiter Auth (scrypt password hashing & signed session tokens)", () => {
  it("hashes and verifies passwords with unique salts", () => {
    const hash1 = hashPassword("my-strong-pass-123");
    const hash2 = hashPassword("my-strong-pass-123");

    expect(hash1).not.toBe(hash2);
    expect(verifyPassword("my-strong-pass-123", hash1)).toBe(true);
    expect(verifyPassword("wrong-password", hash1)).toBe(false);
  });

  it("signs and verifies recruiter session tokens and rejects tampering", () => {
    const token = createSessionToken({
      id: "rec-123",
      email: "founder@studio.kg",
      companyName: "Nomad Studio",
    });

    const verified = verifySessionToken(token);
    expect(verified?.id).toBe("rec-123");
    expect(verified?.email).toBe("founder@studio.kg");

    const [payload, sig] = token.split(".");
    const tampered = `${payload.slice(0, -1)}X.${sig}`;
    expect(verifySessionToken(tampered)).toBeNull();
  });
});
