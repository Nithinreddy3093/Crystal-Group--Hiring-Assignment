"use client";

import { useMemo, useState } from "react";
import {
  Calendar,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Minus,
  Award,
  Clock,
  Users,
  Target,
  MessageCircleQuestion,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { formatMonthLabel } from "@/lib/team";
import {
  EmployeeCoachingReport,
  PerformanceReview,
  TeamMember,
} from "@/lib/types";

interface EmployeeDashboardProps {
  user: TeamMember;
  reviews: PerformanceReview[];
  loadingReviews: boolean;
  aiHeaders: Record<string, string>;
  onOpenAISettings: () => void;
}

function scoreChipColor(score: number) {
  if (score >= 4.5) return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (score >= 3.5) return "bg-sky-50 text-sky-700 border-sky-200";
  if (score >= 2.5) return "bg-amber-50 text-amber-800 border-amber-200";
  return "bg-rose-50 text-rose-700 border-rose-200";
}

export function EmployeeDashboard({
  user,
  reviews,
  loadingReviews,
  aiHeaders,
  onOpenAISettings,
}: EmployeeDashboardProps) {
  const [coaching, setCoaching] = useState<EmployeeCoachingReport | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const sortedReviews = useMemo(
    () =>
      [...reviews].sort((a, b) =>
        b.review_month.localeCompare(a.review_month)
      ),
    [reviews]
  );

  const stats = useMemo(() => {
    if (sortedReviews.length === 0) {
      return {
        avgOverall: "—",
        avgQuality: "—",
        avgAttendance: "—",
        avgTeamwork: "—",
        latestDelta: null as number | null,
      };
    }

    const n = sortedReviews.length;
    const avgOverall = (
      sortedReviews.reduce((s, r) => s + Number(r.overall_score), 0) / n
    ).toFixed(2);
    const avgQuality = (
      sortedReviews.reduce((s, r) => s + r.output_quality, 0) / n
    ).toFixed(1);
    const avgAttendance = (
      sortedReviews.reduce((s, r) => s + r.attendance, 0) / n
    ).toFixed(1);
    const avgTeamwork = (
      sortedReviews.reduce((s, r) => s + r.teamwork, 0) / n
    ).toFixed(1);

    const latestDelta =
      sortedReviews.length >= 2
        ? Number(
            (
              Number(sortedReviews[0].overall_score) -
              Number(sortedReviews[1].overall_score)
            ).toFixed(2)
          )
        : null;

    return {
      avgOverall,
      avgQuality,
      avgAttendance,
      avgTeamwork,
      latestDelta,
    };
  }, [sortedReviews]);

  async function handleGenerateCoaching() {
    setAiError(null);
    setLoadingAI(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...aiHeaders,
        },
        body: JSON.stringify({
          action: "employee_coaching",
          employeeId: user.id,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAiError(json.error || "Failed to generate coaching brief.");
        return;
      }
      setCoaching(json.coaching);
    } catch {
      setAiError("Network error while calling AI Growth Coach.");
    } finally {
      setLoadingAI(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white font-bold text-lg flex items-center justify-center shadow-xs shrink-0">
            {user.avatarInitials}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">{user.name}</h1>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                {user.department}
              </span>
            </div>
            <p className="text-sm text-slate-500 mt-0.5">
              {user.title} · Personal Performance Timeline
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGenerateCoaching}
          disabled={loadingAI || sortedReviews.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2.5 transition cursor-pointer shadow-xs disabled:opacity-50"
        >
          {loadingAI ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          {loadingAI ? "Preparing Brief..." : "AI Growth & 1:1 Prep Coach"}
        </button>
      </div>

      {/* Personal Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Career Avg Score</span>
            <Award className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {stats.avgOverall}
            </span>
            {stats.latestDelta !== null && (
              <span
                className={`text-xs font-semibold inline-flex items-center gap-0.5 ${
                  stats.latestDelta > 0
                    ? "text-emerald-600"
                    : stats.latestDelta < 0
                    ? "text-rose-600"
                    : "text-slate-500"
                }`}
              >
                {stats.latestDelta > 0 ? (
                  <TrendingUp className="w-3.5 h-3.5" />
                ) : stats.latestDelta < 0 ? (
                  <TrendingDown className="w-3.5 h-3.5" />
                ) : (
                  <Minus className="w-3.5 h-3.5" />
                )}
                {stats.latestDelta > 0 ? "+" : ""}
                {stats.latestDelta} last mo
              </span>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Output Quality Avg</span>
            <Target className="w-4 h-4 text-sky-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {stats.avgQuality}{" "}
            <span className="text-sm font-normal text-slate-400">/ 5</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Attendance Avg</span>
            <Clock className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {stats.avgAttendance}{" "}
            <span className="text-sm font-normal text-slate-400">/ 5</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Teamwork Avg</span>
            <Users className="w-4 h-4 text-violet-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {stats.avgTeamwork}{" "}
            <span className="text-sm font-normal text-slate-400">/ 5</span>
          </div>
        </div>
      </div>

      {/* AI Growth & 1:1 Prep Card */}
      {(coaching || aiError) && (
        <div className="bg-white rounded-2xl border border-indigo-200 shadow-sm p-5 sm:p-6">
          {aiError ? (
            <div className="flex items-center justify-between gap-3 text-xs sm:text-sm text-rose-700">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{aiError}</span>
              </div>
              <button
                type="button"
                onClick={onOpenAISettings}
                className="text-xs font-semibold text-indigo-700 underline shrink-0 cursor-pointer"
              >
                AI Settings
              </button>
            </div>
          ) : (
            coaching && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-600" />
                    <h2 className="text-sm font-bold text-slate-900">
                      Personal AI Growth & 1:1 Prep Brief
                    </h2>
                  </div>
                  <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 font-medium">
                    {coaching.provider}
                  </span>
                </div>

                <p className="text-sm text-slate-800 bg-indigo-50/50 border border-indigo-100 rounded-xl p-3.5 leading-relaxed">
                  {coaching.trajectorySummary}
                </p>

                <div className="grid md:grid-cols-2 gap-4 text-xs">
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5">
                    <div className="font-bold text-emerald-900 uppercase tracking-wide text-[11px]">
                      Top Strength
                    </div>
                    <p className="text-slate-700 mt-1 leading-relaxed">
                      {coaching.topStrength}
                    </p>
                  </div>
                  <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-3.5">
                    <div className="font-bold text-amber-900 uppercase tracking-wide text-[11px]">
                      Primary Focus Area
                    </div>
                    <p className="text-slate-700 mt-1 leading-relaxed">
                      {coaching.focusArea}
                    </p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4 text-xs">
                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
                    <div className="font-bold text-slate-800 uppercase tracking-wide text-[11px] mb-2">
                      Next-Month Action Goals
                    </div>
                    <ul className="list-disc pl-4 space-y-1.5 text-slate-700">
                      {coaching.nextMonthGoals.map((g, i) => (
                        <li key={i}>{g}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
                    <div className="font-bold text-slate-800 uppercase tracking-wide text-[11px] mb-2 flex items-center gap-1.5">
                      <MessageCircleQuestion className="w-3.5 h-3.5 text-indigo-600" />
                      Questions to Bring to Your 1:1
                    </div>
                    <ul className="list-disc pl-4 space-y-1.5 text-slate-700">
                      {coaching.oneOnOneQuestions.map((q, i) => (
                        <li key={i}>{q}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      )}

      {/* Monthly Score & Feedback Timeline */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Monthly Performance Timeline
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Chronological record of scores and manager feedback from Supabase
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {sortedReviews.length}{" "}
            {sortedReviews.length === 1 ? "check-in" : "check-ins"}
          </span>
        </div>

        {loadingReviews ? (
          <div className="py-10 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading your timeline from Supabase...
          </div>
        ) : sortedReviews.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/60">
            <Calendar className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">
              No monthly check-ins recorded yet for {user.name}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Sign in as Manager to submit a review for this employee, or load
              sample history.
            </p>
          </div>
        ) : (
          <div className="relative pl-6 sm:pl-8 space-y-6 before:content-[''] before:absolute before:left-2.5 sm:before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
            {sortedReviews.map((rev, idx) => {
              const prev = sortedReviews[idx + 1];
              const delta = prev
                ? Number(
                    (
                      Number(rev.overall_score) - Number(prev.overall_score)
                    ).toFixed(2)
                  )
                : null;

              return (
                <div key={rev.id} className="relative">
                  {/* Timeline node */}
                  <span
                    className={`absolute -left-[22px] sm:-left-[26px] top-1.5 w-3.5 h-3.5 rounded-full ring-4 ring-white ${
                      idx === 0 ? "bg-indigo-600" : "bg-slate-400"
                    }`}
                  />

                  <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4 sm:p-5 hover:border-indigo-200 transition">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm sm:text-base font-bold text-slate-900">
                          {formatMonthLabel(rev.review_month)}
                        </span>
                        {idx === 0 && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                            Latest
                          </span>
                        )}
                        {rev.ai_enhanced && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                            <Sparkles className="w-3 h-3" />
                            AI-Calibrated
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {delta !== null && (
                          <span
                            className={`text-xs font-semibold ${
                              delta > 0
                                ? "text-emerald-600"
                                : delta < 0
                                ? "text-rose-600"
                                : "text-slate-500"
                            }`}
                          >
                            {delta > 0 ? `+${delta}` : delta} vs prev
                          </span>
                        )}
                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-full border ${scoreChipColor(
                            Number(rev.overall_score)
                          )}`}
                        >
                          Overall {Number(rev.overall_score).toFixed(2)} / 5
                        </span>
                      </div>
                    </div>

                    {/* 3 Dimension Breakdown */}
                    <div className="grid grid-cols-3 gap-2.5 mb-3.5">
                      {[
                        { label: "Output Quality", val: rev.output_quality },
                        { label: "Attendance", val: rev.attendance },
                        { label: "Teamwork", val: rev.teamwork },
                      ].map((dim) => (
                        <div
                          key={dim.label}
                          className="bg-white rounded-xl border border-slate-200/80 px-3 py-2 flex items-center justify-between gap-2"
                        >
                          <span className="text-[11px] font-medium text-slate-500 truncate">
                            {dim.label}
                          </span>
                          <span className="text-sm font-bold text-slate-900">
                            {dim.val}/5
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Manager Feedback */}
                    <div className="bg-white rounded-xl border border-slate-200/70 p-3.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-1">
                        Manager Feedback · {rev.manager_name}
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {rev.comment}
                      </p>
                    </div>

                    <div className="mt-2.5 text-[11px] text-slate-400 flex items-center justify-between">
                      <span>
                        Recorded {new Date(rev.created_at).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
