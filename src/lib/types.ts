export interface RubricCriterion {
  id: string;
  label: string;
  description: string;
  maxScore: number; // 1-4 scale
}

export interface SandboxTask {
  id: string;
  title: string;
  role: string;
  category:
    | "Events"
    | "Social Media"
    | "Video / Podcast"
    | "Photography"
    | "Marketing"
    | "Operations"
    | "Customer Support"
    | "Analytics"
    | "Product"
    | "Custom";
  durationMinutes: number;
  difficulty: "Entry / Intern" | "Junior";
  nonCommercialBadge: string;
  deliverableFormat?: "written" | "visual" | "link-breakdown";
  purpleStyle?: string;
  dealbreakers?: string;
  lang?: "en" | "ru";
  scenario: string;
  constraints: string[];
  deliverablePrompt: string;
  starterTemplate: string;
  rubric: RubricCriterion[];
}

export interface RedactionItem {
  category: "email" | "phone" | "url" | "university" | "identity" | "age_gender";
  originalPreview: string;
  replacement: string;
  count: number;
}

export interface PiiStripResult {
  sanitizedText: string;
  totalRedactions: number;
  redactions: RedactionItem[];
}

export interface WorkspaceTelemetry {
  elapsedSeconds: number;
  pasteCount: number;
  pastedChars: number;
  totalChars: number;
  tabSwitchCount: number;
  keystrokeCount: number;
  defenseCancelCount?: number;
  pastedSnippets?: string[];
}

export interface DefenseQuestion {
  id: string;
  question: string;
  targetQuote: string;
  timeLimitSeconds: number;
}

export interface DefenseAnswer {
  questionId: string;
  question: string;
  transcript: string;
  inputMode: "voice" | "timed-typing";
  responseSeconds: number;
  timeLimitSeconds: number;
}

export interface RubricScoreItem {
  criterionId: string;
  label: string;
  score: number; // 1-4
  maxScore: number;
  rationale: string;
}

export interface LearningFeedback {
  strengths: string[];
  improvements: string[];
  nextPracticeExercise: string;
  encouragementNote: string;
}

export interface AuthorshipBreakdown {
  score: number; // 0-100
  verdict: "Verified Human Author" | "Needs Manual Review" | "High AI-Copy Risk";
  pasteRatio: number; // 0-1
  signals: string[];
}

export interface EvaluationResult {
  candidateAlias: string;
  taskId: string;
  taskTitle: string;
  overallScore: number; // 0-100
  rubricScores: RubricScoreItem[];
  authorship: AuthorshipBreakdown;
  pastedSnippets?: string[];
  defenseSummary: string;
  learningFeedback: LearningFeedback;
  piiRedactionCount: number;
  usedLiveGemini: boolean;
  verifiedToken?: string;
  evaluatedAt: string;
}

export interface DemoCandidate {
  id: string;
  blindAlias: string;
  rawSubmissionWithPii: string;
  telemetry: WorkspaceTelemetry;
  isHiddenFaker: boolean;
  defenseTranscripts: {
    question: string;
    answer: string;
    responseSeconds: number;
    agentNote: string;
  }[];
  evaluation: EvaluationResult;
}

export type DeliverableFormat = "written" | "visual" | "link-breakdown";

export interface RecruiterRecord {
  id: string;
  email: string;
  companyName: string;
  passwordHash: string;
  createdAt: string;
}

export interface ScreeningRoleRecord {
  id: string;
  ownerId?: string | null;
  dashboardKey: string;
  companyLabel: string;
  roleTitle: string;
  category: SandboxTask["category"];
  deliverableFormat: DeliverableFormat;
  purpleStyle: string;
  dealbreakers: string;
  task: SandboxTask;
  createdAt: string;
}

export interface StoredSubmissionRecord {
  id: string;
  roleId: string;
  blindAlias: string;
  sanitizedSubmission: string;
  visualDataUrl?: string | null;
  visualFileName?: string | null;
  lockedContact: string;
  contactRevealed: boolean;
  evaluation: EvaluationResult;
  defenseAnswers: DefenseAnswer[];
  overallScore: number;
  authorshipScore: number;
  purpleFitScore: number;
  createdAt: string;
}
