# Crystal People (Lite) — Technical Document

## 1. Problem & Architecture Overview
**Crystal People (Lite)** is an internal monthly performance check-in prototype built for Crystal Group’s 20-person Cold Chain operations team. It supports two roles—**Manager** (monthly 1–5 scoring + written feedback) and **Employee** (chronological score & feedback timeline)—backed by **Supabase (PostgreSQL)** and a **free AI API** (Google Gemini 3.5 Flash-Lite or Groq Llama 3.3 70B).

```text
Browser (Next.js Client UI)
 ├── LoginScreen (Hardcoded 1 Manager + 20 Employees)
 ├── ManagerDashboard (1–5 Scorer, AI Feedback Coach, AI Team Pulse)
 └── EmployeeDashboard (Score Timeline, AI 1:1 Prep Coach)
        │
        ▼ (Next.js Route Handlers: /api/reviews, /api/ai, /api/seed, /api/health)
 ├── Supabase PostgreSQL (public.performance_reviews)
 └── Free AI REST API (Gemini 2.5 Flash / Groq Llama 3.3 70B)
```

Using **Next.js App Router** keeps AI API keys strictly server-side inside `/api/ai` (never bundled in client JS), while giving a single deployable project for Vercel.

---

## 2. Database Design (`supabase/schema.sql`)
All monthly check-ins live in a single table `public.performance_reviews` with one row per employee per review month:

- **Identity & Org Context**: `id` (UUID), `employee_id`, `employee_name`, `employee_role`, `department`, `manager_name`
- **Review Data**: `review_month` (`YYYY-MM`), `output_quality` (1–5), `attendance` (1–5), `teamwork` (1–5), `overall_score` (`numeric(3,2)` Postgres generated column averaging the 3 scores), `comment` (`text`), `ai_enhanced` (`boolean`)
- **Timestamps & Integrity**: `created_at`, `updated_at` (auto-updated via trigger), and `UNIQUE (employee_id, review_month)` so re-submitting a review for the same month performs a clean upsert instead of creating duplicates.

---

## 3. Role Workflows
1. **Simple Login (`src/components/LoginScreen.tsx`)**: Hardcoded roster of 1 Operations Manager and 20 employees across Cold Storage Ops, Fleet & Dispatch, Quality & Compliance, and Client Fulfillment (`src/lib/team.ts`). Session state persists in `sessionStorage` so reviewers can switch roles effortlessly.
2. **Manager Dashboard (`src/components/ManagerDashboard.tsx`)**:
   - Tracks monthly completion (`Reviewed / 20`, `Pending`, `Month Avg`, `Lowest Dimension`).
   - Filterable 20-person roster showing pending vs. completed status for the selected month.
   - Interactive 1–5 scoring across **Output Quality**, **Attendance**, and **Teamwork**, written comment box, and prior-month review history for context.
3. **Employee Dashboard (`src/components/EmployeeDashboard.tsx`)**:
   - Displays personal KPI averages, dimension breakdowns, month-over-month score deltas, and a vertical chronological timeline of manager feedback and timestamps.

---

## 4. Meaningful AI Integration (`src/lib/ai.ts`, `/api/ai`)
Rather than adding decorative text generation, the free AI layer targets three concrete bottlenecks in monthly check-ins:

1. **AI Feedback Coach (Point-of-Entry Calibration)**: Compares the manager’s 1–5 scores and historical reviews against their draft comment, flags score–comment mismatches (e.g., `Attendance = 2/5` unmentioned in the draft), scores clarity (1–10), and produces an SBI-framed (Situation–Behavior–Impact) rewrite with next-month action items.
2. **AI Team Pulse (Early Warning Across 20 Employees)**: Reads recent Supabase reviews across the team to surface multi-month score dips, standout performers, the lowest team dimension, and 3 concrete 1:1 talking points.
3. **Employee AI Growth & 1:1 Prep**: Synthesizes an employee’s Supabase timeline into strengths, focus areas, measurable next-month goals, and 2 questions to bring to their manager 1:1.

---

## 5. Security, Trade-Offs & Setup
- **Prototype Trade-Off**: Hardcoded login uses a permissive RLS policy (`Prototype full access`) on `performance_reviews` so evaluators can test both roles immediately without auth friction. Production hardening would add Supabase Auth + per-user RLS policies (`employee_id = auth.uid()`).
- **Zero-Cost Hosting Stack**: Vercel (Hobby) + Supabase (Free Tier) + Google AI Studio Gemini Free Tier (or Groq Free Tier fallback).
