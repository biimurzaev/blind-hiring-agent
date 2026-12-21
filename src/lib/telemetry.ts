import { AuthorshipBreakdown, DefenseAnswer, WorkspaceTelemetry } from "./types";

/**
 * Deterministically combines workspace behavioral signals (paste ratio, tab switches,
 * typing cadence) with the AI Defense Agent's consistency score (0-100) to compute
 * an auditable Authorship Confidence Score.
 */
export function computeAuthorshipBreakdown(
  telemetry: WorkspaceTelemetry,
  answers: DefenseAnswer[],
  defenseConsistencyScore: number
): AuthorshipBreakdown {
  const safeTotalChars = Math.max(telemetry.totalChars, 1);
  const pasteRatio = Math.min(1, Math.max(0, telemetry.pastedChars / safeTotalChars));
  const clampedDefense = Math.min(100, Math.max(0, defenseConsistencyScore));

  // Behavioral integrity starts at 100 and deducts only on clear copy-paste/tab-jump anomalies
  let behavioralScore = 100;
  const signals: string[] = [];

  if (pasteRatio >= 0.7) {
    behavioralScore -= 55;
    signals.push(`High copy-paste ratio (${Math.round(pasteRatio * 100)}% of submission pasted)`);
  } else if (pasteRatio >= 0.35) {
    behavioralScore -= 25;
    signals.push(`Moderate paste detected (${Math.round(pasteRatio * 100)}% pasted)`);
  } else {
    signals.push(`Organic typing pattern (${Math.round(pasteRatio * 100)}% pasted)`);
  }

  if (telemetry.tabSwitchCount >= 5) {
    behavioralScore -= 20;
    signals.push(`Frequent tab switching (${telemetry.tabSwitchCount} switches during task)`);
  } else if (telemetry.tabSwitchCount >= 3) {
    behavioralScore -= 8;
    signals.push(`Some tab switching (${telemetry.tabSwitchCount} switches)`);
  } else {
    signals.push(`Focused workspace session (${telemetry.tabSwitchCount} tab switches)`);
  }

  if (telemetry.totalChars >= 400 && telemetry.elapsedSeconds > 0 && telemetry.elapsedSeconds < 60) {
    behavioralScore -= 20;
    signals.push(`Unusually fast submission (${telemetry.totalChars} chars in ${telemetry.elapsedSeconds}s)`);
  }

  const cancelCount = telemetry.defenseCancelCount ?? 0;
  if (cancelCount >= 2) {
    behavioralScore -= 45;
    signals.push(`Abandoned live defense mid-session (${cancelCount} restarts logged)`);
  } else if (cancelCount === 1) {
    behavioralScore -= 25;
    signals.push("Abandoned live defense mid-session (1 restart logged)");
  }

  const answeredCount = answers.filter((a) => a.transcript.trim().length >= 20).length;
  if (answers.length > 0 && answeredCount === answers.length) {
    const avgSec = Math.round(
      answers.reduce((sum, a) => sum + a.responseSeconds, 0) / answers.length
    );
    signals.push(`Completed ${answeredCount}/${answers.length} timed defense prompts (avg ${avgSec}s)`);
  } else if (answers.length > 0) {
    behavioralScore -= 15;
    signals.push(`Incomplete timed defense (${answeredCount}/${answers.length} substantive answers)`);
  }

  behavioralScore = Math.max(0, Math.min(100, behavioralScore));

  // Weighted formula: 65% live voice/timed defense consistency + 35% workspace behavioral integrity
  let finalScore = Math.round(clampedDefense * 0.65 + behavioralScore * 0.35);

  // Hard anti-cheat ceilings: heavy copy-paste can NEVER earn "Verified Human Author"
  // even if the candidate talks smoothly during the live defense.
  if (pasteRatio >= 0.8) {
    finalScore = Math.min(finalScore, 48);
  } else if (pasteRatio >= 0.55) {
    finalScore = Math.min(finalScore, 68);
  }

  let verdict: AuthorshipBreakdown["verdict"] = "Verified Human Author";
  if (finalScore < 55 || pasteRatio >= 0.8) {
    verdict = "High AI-Copy Risk";
  } else if (finalScore < 75 || pasteRatio >= 0.55) {
    verdict = "Needs Manual Review";
  }

  return {
    score: finalScore,
    verdict,
    pasteRatio: Number(pasteRatio.toFixed(2)),
    signals,
  };
}
