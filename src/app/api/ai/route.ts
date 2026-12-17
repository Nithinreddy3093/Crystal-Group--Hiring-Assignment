import { NextRequest, NextResponse } from "next/server";
import {
  analyzeReviewDraft,
  generateEmployeeCoaching,
  generateTeamPulse,
  resolveAICredentials,
} from "@/lib/ai";
import { createSupabaseServerClient } from "@/lib/supabase";
import { EMPLOYEES, findUserById } from "@/lib/team";
import { PerformanceReview } from "@/lib/types";

export async function POST(req: NextRequest) {
  const overrideKey = req.headers.get("x-ai-api-key");
  const overrideProvider = req.headers.get("x-ai-provider");
  const creds = resolveAICredentials(overrideKey, overrideProvider);

  if (!creds) {
    return NextResponse.json(
      {
        error:
          "No free AI API key configured. Add GEMINI_API_KEY (or GROQ_API_KEY) to .env.local, or paste a free key in AI Settings.",
        code: "AI_NOT_CONFIGURED",
      },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const { action } = body ?? {};
    const supabase = createSupabaseServerClient();

    if (action === "analyze_draft") {
      const { employeeId, reviewMonth, scores, draftComment } = body;
      const employee = findUserById(String(employeeId || ""));
      if (!employee || employee.role !== "employee") {
        return NextResponse.json({ error: "Invalid employee." }, { status: 400 });
      }
      if (!String(draftComment || "").trim()) {
        return NextResponse.json(
          { error: "Write a short rough draft comment first so AI can analyze and elevate it." },
          { status: 400 }
        );
      }

      let history: PerformanceReview[] = [];
      if (supabase) {
        const { data } = await supabase
          .from("performance_reviews")
          .select("*")
          .eq("employee_id", employee.id)
          .order("review_month", { ascending: false })
          .limit(6);
        history = (data as PerformanceReview[]) ?? [];
      }

      const analysis = await analyzeReviewDraft({
        creds,
        employee,
        reviewMonth: String(reviewMonth || ""),
        scores: {
          output_quality: Number(scores?.output_quality || 3),
          attendance: Number(scores?.attendance || 3),
          teamwork: Number(scores?.teamwork || 3),
        },
        draftComment: String(draftComment),
        history,
      });

      return NextResponse.json({ analysis });
    }

    if (action === "team_pulse") {
      if (!supabase) {
        return NextResponse.json(
          { error: "Supabase is not configured." },
          { status: 503 }
        );
      }

      const { data, error } = await supabase
        .from("performance_reviews")
        .select("*")
        .order("review_month", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(80);

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      const reviews = (data as PerformanceReview[]) ?? [];
      if (reviews.length === 0) {
        return NextResponse.json(
          { error: "No reviews in Supabase yet. Seed sample data or submit a review first." },
          { status: 400 }
        );
      }

      const pulse = await generateTeamPulse({
        creds,
        reviews,
        teamSize: EMPLOYEES.length,
      });

      return NextResponse.json({ pulse });
    }

    if (action === "employee_coaching") {
      const { employeeId } = body;
      const employee = findUserById(String(employeeId || ""));
      if (!employee || employee.role !== "employee") {
        return NextResponse.json({ error: "Invalid employee." }, { status: 400 });
      }
      if (!supabase) {
        return NextResponse.json(
          { error: "Supabase is not configured." },
          { status: 503 }
        );
      }

      const { data, error } = await supabase
        .from("performance_reviews")
        .select("*")
        .eq("employee_id", employee.id)
        .order("review_month", { ascending: false });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      const reviews = (data as PerformanceReview[]) ?? [];
      if (reviews.length === 0) {
        return NextResponse.json(
          { error: "No performance reviews found yet for this employee." },
          { status: 400 }
        );
      }

      const coaching = await generateEmployeeCoaching({
        creds,
        employee,
        reviews,
      });

      return NextResponse.json({ coaching });
    }

    return NextResponse.json({ error: "Unsupported AI action." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "AI request failed." },
      { status: 500 }
    );
  }
}
