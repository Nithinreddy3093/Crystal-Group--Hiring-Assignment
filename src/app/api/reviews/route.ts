import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase";
import { findUserById, MANAGER_USER } from "@/lib/team";

export async function GET(req: NextRequest) {
  const supabase = createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error:
          "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
        code: "SUPABASE_NOT_CONFIGURED",
      },
      { status: 503 }
    );
  }

  const employeeId = req.nextUrl.searchParams.get("employeeId");
  const month = req.nextUrl.searchParams.get("month");

  let query = supabase
    .from("performance_reviews")
    .select("*")
    .order("review_month", { ascending: false })
    .order("created_at", { ascending: false });

  if (employeeId) {
    query = query.eq("employee_id", employeeId);
  }
  if (month) {
    query = query.eq("review_month", month);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json(
      { error: error.message, code: "SUPABASE_QUERY_ERROR" },
      { status: 500 }
    );
  }

  return NextResponse.json({ reviews: data ?? [] });
}

export async function POST(req: NextRequest) {
  const supabase = createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error:
          "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
        code: "SUPABASE_NOT_CONFIGURED",
      },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const {
      employee_id,
      review_month,
      output_quality,
      attendance,
      teamwork,
      comment,
      ai_enhanced,
    } = body ?? {};

    const employee = findUserById(String(employee_id || ""));
    if (!employee || employee.role !== "employee") {
      return NextResponse.json(
        { error: "Invalid employee selected." },
        { status: 400 }
      );
    }

    if (!/^\d{4}-\d{2}$/.test(String(review_month || ""))) {
      return NextResponse.json(
        { error: "Review month must be in YYYY-MM format." },
        { status: 400 }
      );
    }

    const q = Number(output_quality);
    const a = Number(attendance);
    const t = Number(teamwork);
    const validScore = (n: number) => Number.isInteger(n) && n >= 1 && n <= 5;
    if (!validScore(q) || !validScore(a) || !validScore(t)) {
      return NextResponse.json(
        { error: "All three dimension scores must be integers from 1 to 5." },
        { status: 400 }
      );
    }

    const cleanComment = String(comment || "").trim();
    if (cleanComment.length < 3) {
      return NextResponse.json(
        { error: "Please include a written manager comment." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("performance_reviews")
      .upsert(
        {
          employee_id: employee.id,
          employee_name: employee.name,
          employee_role: employee.title,
          department: employee.department,
          manager_name: MANAGER_USER.name,
          review_month,
          output_quality: q,
          attendance: a,
          teamwork: t,
          comment: cleanComment,
          ai_enhanced: Boolean(ai_enhanced),
        },
        { onConflict: "employee_id,review_month" }
      )
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: error.message, code: "SUPABASE_UPSERT_ERROR" },
        { status: 500 }
      );
    }

    return NextResponse.json({ review: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to save performance review.",
      },
      { status: 400 }
    );
  }
}
