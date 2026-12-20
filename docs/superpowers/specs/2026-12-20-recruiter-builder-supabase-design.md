# Design: Recruiter Task Builder, Purple Fit, Visual Uploads & Supabase Inbox

## Intent & Why
Founders and hiring managers for remote, creative, and hands-on roles (Event Coordinator, Social Media Manager, Podcast Video Editor, Photographer, etc.) don't want to read 100 AI-generated CVs. They want to drop one 30-minute test link into their job post, catch ChatGPT fakers automatically, find people who share their team's thinking style ("Purple vs. Green" fit), and only interview the top 3–5 real people.

## Core Decisions (Approved: Approach 1 — Supabase)
1. **Database & Storage:** Free **Supabase** (PostgreSQL + Storage bucket `submission-visuals`, 500MB DB + 1GB storage free) accessed strictly server-side via `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`. Includes an automatic local JSON fallback (`.data/blindproof-db.json`) for instant local testing before keys are pasted.
2. **Zero-Friction Recruiter Access:** Creating a role in `/builder` generates two links immediately:
   - **Candidate Screening Link:** `/apply/[roleId]`
   - **Private Recruiter Dashboard Link:** `/dashboard/[roleId]?key=[secretKey]` (constant-time verified; no login wall blocking busy founders).
3. **Anti-Exploitation Guardrail:** The Task Builder AI rewrites the founder's real headache into a **standardized, fictional 30-minute sandbox** (never real client deliverables) and caps visual uploads to a single sample image (<=4MB).
4. **True Blind-to-Interview Handoff:** Candidates put their Telegram/WhatsApp/email in a separate locked contact field that is never shown during blind ranking and is unlocked only when the founder clicks **"Reveal Contact & Invite"**.
5. **Purple Fit Calibration:** Every custom role includes a dedicated rubric criterion for the founder's stated thinking style, and Mentor Feedback clearly distinguishes skill quality from style fit.
