# Submission Note — AI Rationale & Future Improvements

## Why did I use AI the way I did?
In real operational teams (like a 20-person Cold Chain unit), monthly check-ins fail for two predictable reasons:
1. **Low-signal manager feedback**: When scoring 20 people every month, managers rush and write vague comments (*"Good work, be on time"*) or accidentally misalign scores and text (giving a `2/5` in Attendance while writing *"Great month overall!"*).
2. **Passive employee history**: Employees see a list of past scores and paragraphs, but aren't always sure how to turn them into concrete goals or a productive 1:1 conversation.

Instead of adding AI as a decorative "summarize this review" button, I placed AI at the exact moments where judgment and clarity matter:
- **At review creation (AI Feedback Coach)**: Before a review hits Supabase, the AI checks **score–comment alignment**, flags unaddressed low/high dimensions, rates clarity (1–10), and offers an SBI-framed (Situation–Behavior–Impact) rewrite grounded in the employee's actual history—without inventing facts.
- **Across the 20-person roster (AI Team Pulse)**: Surfaces early warning signs (such as a two-month attendance or teamwork dip) and suggests concrete 1:1 talking points.
- **On the Employee Timeline (AI Growth & 1:1 Prep)**: Translates past scores and feedback into next-month goals and 2 practical questions for the employee to ask their manager.

---

## What would I improve with more time?
1. **Real Authentication & Row-Level Security (RLS)**: Replace the hardcoded demo login with Supabase Auth (magic link or Google Workspace SSO) and strict PostgreSQL RLS so employees can only read their own rows and managers can only score their direct reports.
2. **Structured Action-Item Tracking Across Months**: Persist AI-suggested or manager-approved next-month action items as checkable items in Supabase, and automatically surface last month's commitments when the manager starts the next monthly review.
3. **Interactive Trend Visualizations & Department Benchmarks**: Add per-dimension sparklines and department-level comparisons (Cold Storage Ops vs. Fleet & Dispatch vs. QA) over 6–12 months.
4. **Automated Tests & Audit History**: Add Playwright end-to-end tests for the Manager/Employee flows, plus an immutable `review_audit_log` table tracking edits to historical reviews.
