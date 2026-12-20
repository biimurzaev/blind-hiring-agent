import { describe, it, expect } from "vitest";
import { stripPii } from "../pii-stripper";

describe("stripPii (deterministic PII & pedigree stripper)", () => {
  it("strips emails, phone numbers, and social/job URLs", () => {
    const input =
      "Contact me at aibek.sadykov@gmail.com or +996 555 123 456. Portfolio: https://linkedin.com/in/aibek-dev and https://hh.kg/resume/99812.";
    const result = stripPii(input);

    expect(result.sanitizedText).not.toContain("aibek.sadykov@gmail.com");
    expect(result.sanitizedText).not.toContain("555 123 456");
    expect(result.sanitizedText).not.toContain("linkedin.com/in/aibek-dev");
    expect(result.sanitizedText).not.toContain("hh.kg/resume/99812");
    expect(result.sanitizedText).toContain("[REDACTED_EMAIL]");
    expect(result.sanitizedText).toContain("[REDACTED_PHONE]");
    expect(result.sanitizedText).toContain("[REDACTED_URL]");
    expect(result.totalRedactions).toBeGreaterThanOrEqual(4);
  });

  it("strips university pedigree, self-introduced names, and age/gender cues", () => {
    const input =
      "Hi, my name is Amina Bekova. I am a 22-year-old female graduate of AUCA (American University of Central Asia) and also studied at Harvard University. My plan cuts ad spend by $420.";
    const result = stripPii(input);

    expect(result.sanitizedText).not.toContain("Amina Bekova");
    expect(result.sanitizedText).not.toContain("22-year-old");
    expect(result.sanitizedText).not.toContain("female");
    expect(result.sanitizedText).not.toContain("AUCA");
    expect(result.sanitizedText).not.toContain("Harvard University");
    // Business logic numbers must remain intact!
    expect(result.sanitizedText).toContain("$420");
    expect(result.totalRedactions).toBeGreaterThanOrEqual(4);
  });

  it("preserves clean business submissions with zero false-positive redactions", () => {
    const input =
      "1. Diagnosis: 3.4% CTR with 0.66% conversion means the landing page is leaking trust. 2. Cut $420 from broad TikTok ads and put $500 into retargeting + $280 into campus ambassadors.";
    const result = stripPii(input);

    expect(result.totalRedactions).toBe(0);
    expect(result.sanitizedText).toBe(input);
  });

  it("strips Cyrillic names, local universities, and demographic cues in Russian", () => {
    const input =
      "Здравствуйте, меня зовут Айбек Садыков, мне 23 года, я закончил КРСУ и АУЦА. Оставим обоих волонтёров на площадке и закажем еду онлайн за $120.";
    const result = stripPii(input);

    expect(result.sanitizedText).not.toContain("Айбек Садыков");
    expect(result.sanitizedText).not.toContain("23 года");
    expect(result.sanitizedText).not.toContain("КРСУ");
    expect(result.sanitizedText).not.toContain("АУЦА");
    expect(result.sanitizedText).toContain("$120");
    expect(result.totalRedactions).toBeGreaterThanOrEqual(4);
  });
});
