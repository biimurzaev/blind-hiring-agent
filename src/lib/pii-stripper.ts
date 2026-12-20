import { PiiStripResult, RedactionItem } from "./types";

interface PiiRule {
  category: RedactionItem["category"];
  pattern: RegExp;
  replacement: string;
}

const PII_RULES: PiiRule[] = [
  {
    category: "email",
    pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
    replacement: "[REDACTED_EMAIL]",
  },
  {
    category: "url",
    pattern:
      /\b(?:https?:\/\/)?(?:www\.)?(?:linkedin\.com\/in\/[^\s,;]+|hh\.kg\/[^\s,;]+|github\.com\/[^\s,;]+|t\.me\/[^\s,;]+|instagram\.com\/[^\s,;]+|https?:\/\/[^\s,;]+)\b/gi,
    replacement: "[REDACTED_URL]",
  },
  {
    category: "phone",
    pattern:
      /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)\d{3}[\s.-]?\d{2,4}(?:[\s.-]?\d{2,4})?\b/g,
    replacement: "[REDACTED_PHONE]",
  },
  {
    category: "university",
    pattern:
      /\b(?:AUCA|American University of Central Asia|KRSU|Ala-Too International University|Kyrgyz National University|Manas University|UCA|University of Central Asia|Nazarbayev University|KIMEP|Harvard University|Stanford University|MIT|Oxford University|Cambridge University|[A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,3}\s+(?:University|College|Institute of Technology|Academy))\b/g,
    replacement: "[REDACTED_UNIVERSITY]",
  },
  {
    category: "identity",
    pattern:
      /\b(?:my name is|i am|i'm|signed,|best regards,|regards,|sincerely,)\s+([A-Z][a-z'-]+(?:\s+[A-Z][a-z'-]+){0,2})/gi,
    replacement: "[REDACTED_NAME]",
  },
  {
    category: "age_gender",
    pattern:
      /\b(?:\d{2}[\s-]year[\s-]old|\b(?:male|female|man|woman|boy|girl|he\/him|she\/her|they\/them)\b)/gi,
    replacement: "[REDACTED_DEMOGRAPHIC]",
  },
];

function isLikelyPhoneNumber(match: string): boolean {
  const digits = match.replace(/\D/g, "");
  // Avoid matching plain dollar/budget amounts or short numbers; require at least 7 digits
  return digits.length >= 7 && digits.length <= 15;
}

export function stripPii(rawText: string): PiiStripResult {
  let sanitizedText = rawText;
  const redactions: RedactionItem[] = [];

  for (const rule of PII_RULES) {
    let count = 0;
    let firstPreview = "";

    sanitizedText = sanitizedText.replace(rule.pattern, (fullMatch, capturedGroup) => {
      if (rule.category === "phone" && !isLikelyPhoneNumber(fullMatch)) {
        return fullMatch;
      }

      count += 1;
      if (!firstPreview) {
        firstPreview = fullMatch.length > 28 ? `${fullMatch.slice(0, 25)}...` : fullMatch;
      }

      // Preserve the intro phrase ("my name is ") when redacting self-introduced names
      if (rule.category === "identity" && typeof capturedGroup === "string") {
        const prefix = fullMatch.slice(0, fullMatch.length - capturedGroup.length);
        return `${prefix}${rule.replacement}`;
      }

      return rule.replacement;
    });

    if (count > 0) {
      redactions.push({
        category: rule.category,
        originalPreview: firstPreview,
        replacement: rule.replacement,
        count,
      });
    }
  }

  const totalRedactions = redactions.reduce((sum, item) => sum + item.count, 0);

  return {
    sanitizedText,
    totalRedactions,
    redactions,
  };
}
