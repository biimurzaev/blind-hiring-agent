import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { RecruiterRecord, ScreeningRoleRecord, StoredSubmissionRecord } from "./types";

interface LocalDbFile {
  recruiters: RecruiterRecord[];
  roles: ScreeningRoleRecord[];
  submissions: StoredSubmissionRecord[];
}

function getLocalDbPath(): string {
  if (process.env.BLINDPROOF_LOCAL_DB_PATH) {
    return process.env.BLINDPROOF_LOCAL_DB_PATH;
  }
  // On Vercel serverless, process.cwd() is read-only; use os.tmpdir() safely
  if (process.env.VERCEL) {
    return path.join(os.tmpdir(), "blindproof-db.json");
  }
  return path.join(process.cwd(), ".data", "blindproof-db.json");
}

function readLocalDb(): LocalDbFile {
  const filePath = getLocalDbPath();
  if (!fs.existsSync(/*turbopackIgnore: true*/ filePath)) {
    return { recruiters: [], roles: [], submissions: [] };
  }
  try {
    const raw = fs.readFileSync(/*turbopackIgnore: true*/ filePath, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalDbFile>;
    return {
      recruiters: Array.isArray(parsed.recruiters) ? parsed.recruiters : [],
      roles: Array.isArray(parsed.roles) ? parsed.roles : [],
      submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
    };
  } catch {
    return { recruiters: [], roles: [], submissions: [] };
  }
}

function writeLocalDb(data: LocalDbFile): void {
  const filePath = getLocalDbPath();
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL?.trim() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  );
}

function getSupabaseAdmin(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  return createClient(
    process.env.SUPABASE_URL!.trim(),
    process.env.SUPABASE_SERVICE_ROLE_KEY!.trim(),
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}

export function verifyDashboardKey(expected: string, provided: string): boolean {
  if (!expected || !provided) return false;
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(provided, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function createRecruiter(recruiter: RecruiterRecord): Promise<void> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { error } = await supabase.from("recruiters").insert({
      id: recruiter.id,
      email: recruiter.email.toLowerCase(),
      company_name: recruiter.companyName,
      password_hash: recruiter.passwordHash,
      created_at: recruiter.createdAt,
    });
    if (error) {
      throw new Error(`Supabase create recruiter failed: ${error.message}`);
    }
    return;
  }

  const db = readLocalDb();
  db.recruiters.push({ ...recruiter, email: recruiter.email.toLowerCase() });
  writeLocalDb(db);
}

export async function getRecruiterByEmail(email: string): Promise<RecruiterRecord | null> {
  const normalized = email.trim().toLowerCase();
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from("recruiters")
      .select("*")
      .eq("email", normalized)
      .maybeSingle();
    if (error || !data) return null;
    return {
      id: data.id,
      email: data.email,
      companyName: data.company_name,
      passwordHash: data.password_hash,
      createdAt: data.created_at,
    };
  }

  const db = readLocalDb();
  return db.recruiters.find((r) => r.email === normalized) || null;
}

export async function listRolesByOwner(ownerId: string): Promise<
  (ScreeningRoleRecord & { submissionCount: number; verifiedCount: number })[]
> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data: rolesData, error } = await supabase
      .from("screening_roles")
      .select("*")
      .eq("owner_id", ownerId)
      .order("created_at", { ascending: false });

    if (error || !rolesData) return [];

    const results = await Promise.all(
      rolesData.map(async (row) => {
        const subs = await listSubmissionsForRole(row.id);
        return {
          id: row.id,
          ownerId: row.owner_id,
          dashboardKey: row.dashboard_key,
          companyLabel: row.company_label,
          roleTitle: row.role_title,
          category: row.category,
          deliverableFormat: row.deliverable_format,
          purpleStyle: row.purple_style,
          dealbreakers: row.dealbreakers,
          task: row.task_json,
          createdAt: row.created_at,
          submissionCount: subs.length,
          verifiedCount: subs.filter(
            (s) => s.evaluation.authorship.verdict === "Verified Human Author"
          ).length,
        };
      })
    );
    return results;
  }

  const db = readLocalDb();
  return db.roles
    .filter((r) => r.ownerId === ownerId)
    .map((role) => {
      const subs = db.submissions.filter((s) => s.roleId === role.id);
      return {
        ...role,
        submissionCount: subs.length,
        verifiedCount: subs.filter(
          (s) => s.evaluation.authorship.verdict === "Verified Human Author"
        ).length,
      };
    });
}

export async function saveScreeningRole(role: ScreeningRoleRecord): Promise<{
  storageMode: "supabase" | "local";
}> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { error } = await supabase.from("screening_roles").insert({
      id: role.id,
      owner_id: role.ownerId || null,
      dashboard_key: role.dashboardKey,
      company_label: role.companyLabel,
      role_title: role.roleTitle,
      category: role.category,
      deliverable_format: role.deliverableFormat,
      purple_style: role.purpleStyle,
      dealbreakers: role.dealbreakers,
      task_json: role.task,
      created_at: role.createdAt,
    });
    if (error) {
      throw new Error(`Supabase insert role failed: ${error.message}`);
    }
    return { storageMode: "supabase" };
  }

  const db = readLocalDb();
  db.roles.unshift(role);
  writeLocalDb(db);
  return { storageMode: "local" };
}

export async function getScreeningRoleById(roleId: string): Promise<ScreeningRoleRecord | null> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from("screening_roles")
      .select("*")
      .eq("id", roleId)
      .maybeSingle();

    if (error || !data) return null;
    return {
      id: data.id,
      ownerId: data.owner_id,
      dashboardKey: data.dashboard_key,
      companyLabel: data.company_label,
      roleTitle: data.role_title,
      category: data.category,
      deliverableFormat: data.deliverable_format,
      purpleStyle: data.purple_style,
      dealbreakers: data.dealbreakers,
      task: data.task_json,
      createdAt: data.created_at,
    };
  }

  const db = readLocalDb();
  return db.roles.find((r) => r.id === roleId) || null;
}

export async function saveSubmission(record: StoredSubmissionRecord): Promise<{
  storageMode: "supabase" | "local";
}> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { error } = await supabase.from("submissions").insert({
      id: record.id,
      role_id: record.roleId,
      blind_alias: record.blindAlias,
      sanitized_submission: record.sanitizedSubmission,
      visual_data_url: record.visualDataUrl || null,
      visual_file_name: record.visualFileName || null,
      locked_contact: record.lockedContact,
      contact_revealed: record.contactRevealed,
      evaluation_json: record.evaluation,
      defense_answers_json: record.defenseAnswers,
      overall_score: record.overallScore,
      authorship_score: record.authorshipScore,
      purple_fit_score: record.purpleFitScore,
      created_at: record.createdAt,
    });
    if (error) {
      throw new Error(`Supabase insert submission failed: ${error.message}`);
    }
    return { storageMode: "supabase" };
  }

  const db = readLocalDb();
  db.submissions.push(record);
  writeLocalDb(db);
  return { storageMode: "local" };
}

export async function listSubmissionsForRole(
  roleId: string
): Promise<StoredSubmissionRecord[]> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from("submissions")
      .select("*")
      .eq("role_id", roleId)
      .order("overall_score", { ascending: false });

    if (error || !data) return [];
    return data.map((row) => ({
      id: row.id,
      roleId: row.role_id,
      blindAlias: row.blind_alias,
      sanitizedSubmission: row.sanitized_submission,
      visualDataUrl: row.visual_data_url,
      visualFileName: row.visual_file_name,
      lockedContact: row.locked_contact,
      contactRevealed: Boolean(row.contact_revealed),
      evaluation: row.evaluation_json,
      defenseAnswers: row.defense_answers_json,
      overallScore: row.overall_score,
      authorshipScore: row.authorship_score,
      purpleFitScore: row.purple_fit_score,
      createdAt: row.created_at,
    }));
  }

  const db = readLocalDb();
  return db.submissions
    .filter((s) => s.roleId === roleId)
    .sort((a, b) => b.overallScore - a.overallScore);
}

export async function revealSubmissionContact(
  roleId: string,
  submissionId: string
): Promise<StoredSubmissionRecord | null> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from("submissions")
      .update({ contact_revealed: true })
      .eq("id", submissionId)
      .eq("role_id", roleId)
      .select("*")
      .maybeSingle();

    if (error || !data) return null;
    return {
      id: data.id,
      roleId: data.role_id,
      blindAlias: data.blind_alias,
      sanitizedSubmission: data.sanitized_submission,
      visualDataUrl: data.visual_data_url,
      visualFileName: data.visual_file_name,
      lockedContact: data.locked_contact,
      contactRevealed: true,
      evaluation: data.evaluation_json,
      defenseAnswers: data.defense_answers_json,
      overallScore: data.overall_score,
      authorshipScore: data.authorship_score,
      purpleFitScore: data.purple_fit_score,
      createdAt: data.created_at,
    };
  }

  const db = readLocalDb();
  const target = db.submissions.find((s) => s.id === submissionId && s.roleId === roleId);
  if (!target) return null;
  target.contactRevealed = true;
  writeLocalDb(db);
  return target;
}
