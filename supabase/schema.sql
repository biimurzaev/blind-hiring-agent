-- BlindHire Supabase Schema (Safe to run or re-run in Supabase SQL Editor)
-- All access goes through Next.js server routes using SUPABASE_SERVICE_ROLE_KEY.

create table if not exists public.recruiters (
  id text primary key,
  email text unique not null,
  company_name text not null,
  password_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.screening_roles (
  id text primary key,
  owner_id text references public.recruiters(id) on delete set null,
  dashboard_key text not null,
  company_label text not null,
  role_title text not null,
  category text not null,
  deliverable_format text not null check (deliverable_format in ('written', 'visual', 'link-breakdown')),
  purple_style text not null,
  dealbreakers text not null,
  task_json jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.screening_roles
  add column if not exists owner_id text references public.recruiters(id) on delete set null;

create table if not exists public.submissions (
  id text primary key,
  role_id text not null references public.screening_roles(id) on delete cascade,
  blind_alias text not null,
  sanitized_submission text not null,
  visual_data_url text,
  visual_file_name text,
  locked_contact text not null,
  contact_revealed boolean not null default false,
  evaluation_json jsonb not null,
  defense_answers_json jsonb not null,
  overall_score integer not null,
  authorship_score integer not null,
  purple_fit_score integer not null default 3,
  created_at timestamptz not null default now()
);

create index if not exists idx_submissions_role_score
  on public.submissions (role_id, overall_score desc);

create index if not exists idx_roles_owner
  on public.screening_roles (owner_id, created_at desc);

alter table public.recruiters enable row level security;
alter table public.screening_roles enable row level security;
alter table public.submissions enable row level security;
