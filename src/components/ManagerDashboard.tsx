"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Sparkles,
  Send,
  Users,
  TrendingDown,
  Award,
  AlertCircle,
  Loader2,
  Search,
  Wand2,
  MessageSquareText,
} from "lucide-react";
import { EMPLOYEES, formatMonthLabel, getRecentMonths } from "@/lib/team";
import {
  Department,
  PerformanceReview,
  ReviewDraftAnalysis,
  TeamMember,
  TeamPulseReport,
} from "@/lib/types";

interface ManagerDashboardProps {
  reviews: PerformanceReview[];
  loadingReviews: boolean;
  onReviewSaved: () => Promise<void>;
  aiHeaders: Record<string, string>;
  onOpenAISettings: () => void;
}

const SCORE_LABELS: Record<number, string> = {
  1: "Needs Urgent Support",
  2: "Below Expectations",
  3: "Meets Expectations",
  4: "Exceeds Expectations",
  5: "Role Model",
};

const DEPARTMENTS: Array<Department | "All"> = [
  "All",
  "Cold Storage Ops",
  "Fleet & Dispatch",
  "Quality & Compliance",
  "Client Fulfillment",
];

function scoreBadgeClass(score: number) {
  if (score >= 4.5) return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (score >= 3.5) return "bg-sky-50 text-sky-700 border-sky-200";
  if (score >= 2.5) return "bg-amber-50 text-amber-800 border-amber-200";
  return "bg-rose-50 text-rose-700 border-rose-200";
}

export function ManagerDashboard({
  reviews,
  loadingReviews,
  onReviewSaved,
  aiHeaders,
  onOpenAISettings,
}: ManagerDashboardProps) {
  const recentMonths = useMemo(() => getRecentMonths(6), []);
  const [selectedMonth, setSelectedMonth] = useState<string>(recentMonths[0]);
  const [selectedEmpId, setSelectedEmpId] = useState<string>("emp-02");
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState<Department | "All">("All");
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "done">(
    "all"
  );

  // Form state
  const [outputQuality, setOutputQuality] = useState<number>(4);
  const [attendance, setAttendance] = useState<number>(4);
  const [teamwork, setTeamwork] = useState<number>(4);
  const [comment, setComment] = useState<string>("");
  const [aiEnhanced, setAiEnhanced] = useState<boolean>(false);

  // Action states
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [analyzingDraft, setAnalyzingDraft] = useState(false);
  const [draftAnalysis, setDraftAnalysis] =
    useState<ReviewDraftAnalysis | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const [loadingPulse, setLoadingPulse] = useState(false);
  const [teamPulse, setTeamPulse] = useState<TeamPulseReport | null>(null);
  const [pulseError, setPulseError] = useState<string | null>(null);

  const selectedEmployee: TeamMember =
    EMPLOYEES.find((e) => e.id === selectedEmpId) || EMPLOYEES[0];

  // Map employee -> review for selectedMonth
  const monthReviewsByEmp = useMemo(() => {
    const map = new Map<string, PerformanceReview>();
    for (const r of reviews) {
      if (r.review_month === selectedMonth) {
        map.set(r.employee_id, r);
      }
    }
    return map;
  }, [reviews, selectedMonth]);

  // Map employee -> latest review across all months
  const latestReviewByEmp = useMemo(() => {
    const map = new Map<string, PerformanceReview>();
    for (const r of reviews) {
      const existing = map.get(r.employee_id);
      if (!existing || r.review_month > existing.review_month) {
        map.set(r.employee_id, r);
      }
    }
    return map;
  }, [reviews]);

  const selectedEmpHistory = useMemo(
    () =>
      reviews
        .filter((r) => r.employee_id === selectedEmployee.id)
        .sort((a, b) => b.review_month.localeCompare(a.review_month)),
    [reviews, selectedEmployee.id]
  );

  // Select employee & preload existing review if already reviewed in selectedMonth
  function handleSelectEmployee(empId: string) {
    setSelectedEmpId(empId);
    setDraftAnalysis(null);
    setAiError(null);
    setSaveMessage(null);

    const existing = monthReviewsByEmp.get(empId);
    if (existing) {
      setOutputQuality(existing.output_quality);
      setAttendance(existing.attendance);
      setTeamwork(existing.teamwork);
      setComment(existing.comment);
      setAiEnhanced(existing.ai_enhanced);
    } else {
      setOutputQuality(4);
      setAttendance(4);
      setTeamwork(4);
      setComment("");
      setAiEnhanced(false);
    }
  }

  function handleMonthChange(newMonth: string) {
    setSelectedMonth(newMonth);
    setDraftAnalysis(null);
    setAiError(null);
    setSaveMessage(null);

    const existing = reviews.find(
      (r) => r.employee_id === selectedEmpId && r.review_month === newMonth
    );
    if (existing) {
      setOutputQuality(existing.output_quality);
      setAttendance(existing.attendance);
      setTeamwork(existing.teamwork);
      setComment(existing.comment);
      setAiEnhanced(existing.ai_enhanced);
    } else {
      setOutputQuality(4);
      setAttendance(4);
      setTeamwork(4);
      setComment("");
      setAiEnhanced(false);
    }
  }

  const filteredEmployees = useMemo(() => {
    return EMPLOYEES.filter((emp) => {
      const matchesSearch =
        emp.name.toLowerCase().includes(search.toLowerCase()) ||
        emp.title.toLowerCase().includes(search.toLowerCase());
      const matchesDept =
        deptFilter === "All" || emp.department === deptFilter;
      const hasReview = monthReviewsByEmp.has(emp.id);
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "done" && hasReview) ||
        (statusFilter === "pending" && !hasReview);
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [search, deptFilter, statusFilter, monthReviewsByEmp]);

  // KPI metrics for selected month
  const monthStats = useMemo(() => {
    const monthList = Array.from(monthReviewsByEmp.values());
    const reviewedCount = monthList.length;
    const pendingCount = EMPLOYEES.length - reviewedCount;
    const avgOverall =
      reviewedCount > 0
        ? (
            monthList.reduce((acc, r) => acc + Number(r.overall_score), 0) /
            reviewedCount
          ).toFixed(2)
        : "—";

    let lowestDim = "—";
    if (reviewedCount > 0) {
      const avgQ =
        monthList.reduce((s, r) => s + r.output_quality, 0) / reviewedCount;
      const avgA =
        monthList.reduce((s, r) => s + r.attendance, 0) / reviewedCount;
      const avgT =
        monthList.reduce((s, r) => s + r.teamwork, 0) / reviewedCount;
      const pairs = [
        { name: "Output Quality", val: avgQ },
        { name: "Attendance", val: avgA },
        { name: "Teamwork", val: avgT },
      ].sort((a, b) => a.val - b.val);
      lowestDim = `${pairs[0].name} (${pairs[0].val.toFixed(1)})`;
    }

    return { reviewedCount, pendingCount, avgOverall, lowestDim };
  }, [monthReviewsByEmp]);

  const liveOverall = ((outputQuality + attendance + teamwork) / 3).toFixed(2);

  async function handleAnalyzeDraft() {
    setAiError(null);
    if (!comment.trim()) {
      setAiError(
        "Enter rough bullet notes or a draft comment first so AI can calibrate and refine it."
      );
      return;
    }
    setAnalyzingDraft(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...aiHeaders,
        },
        body: JSON.stringify({
          action: "analyze_draft",
          employeeId: selectedEmployee.id,
          reviewMonth: selectedMonth,
          scores: {
            output_quality: outputQuality,
            attendance,
            teamwork,
          },
          draftComment: comment,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAiError(json.error || "Failed to analyze draft.");
        return;
      }
      setDraftAnalysis(json.analysis);
    } catch {
      setAiError("Network error while calling AI Feedback Coach.");
    } finally {
      setAnalyzingDraft(false);
    }
  }

  async function handleRunTeamPulse() {
    setPulseError(null);
    setLoadingPulse(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...aiHeaders,
        },
        body: JSON.stringify({ action: "team_pulse" }),
      });
      const json = await res.json();
      if (!res.ok) {
        setPulseError(json.error || "Failed to generate Team Pulse.");
        return;
      }
      setTeamPulse(json.pulse);
    } catch {
      setPulseError("Network error while calling AI Team Pulse.");
    } finally {
      setLoadingPulse(false);
    }
  }

  async function handleSubmitReview(e: React.FormEvent) {
    e.preventDefault();
    setSaveMessage(null);
    if (comment.trim().length < 3) {
      setSaveMessage({
        type: "error",
        text: "Please enter a written comment before submitting.",
      });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employee_id: selectedEmployee.id,
          review_month: selectedMonth,
          output_quality: outputQuality,
          attendance,
          teamwork,
          comment: comment.trim(),
          ai_enhanced: aiEnhanced,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setSaveMessage({
          type: "error",
          text: json.error || "Failed to save review to Supabase.",
        });
        return;
      }
      await onReviewSaved();
      setSaveMessage({
        type: "success",
        text: `Saved ${formatMonthLabel(selectedMonth)} check-in for ${
          selectedEmployee.name
        } to Supabase.`,
      });
    } catch {
      setSaveMessage({
        type: "error",
        text: "Network error while saving review.",
      });
    } finally {
      setSaving(false);
    }
  }

  const existingForSelected = monthReviewsByEmp.get(selectedEmployee.id);

  return (
    <div className="space-y-6">
      {/* Top Month & KPI Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Manager Check-In Console
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            20-person Cold Chain team · Score 1–5 across Output Quality,
            Attendance, and Teamwork
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="month-select"
              className="text-xs font-semibold text-slate-600"
            >
              Review Month:
            </label>
            <select
              id="month-select"
              value={selectedMonth}
              onChange={(e) => handleMonthChange(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
            >
              {recentMonths.map((m) => (
                <option key={m} value={m}>
                  {formatMonthLabel(m)}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleRunTeamPulse}
            disabled={loadingPulse}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold px-4 py-2.5 transition cursor-pointer shadow-xs disabled:opacity-60"
          >
            {loadingPulse ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            {loadingPulse ? "Analyzing Team..." : "Run AI Team Pulse"}
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Reviewed ({formatMonthLabel(selectedMonth)})</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {monthStats.reviewedCount}{" "}
            <span className="text-sm font-normal text-slate-400">/ 20</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Pending Check-Ins</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {monthStats.pendingCount}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Month Avg Score</span>
            <Award className="w-4 h-4 text-sky-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {monthStats.avgOverall}
            {monthStats.avgOverall !== "—" && (
              <span className="text-sm font-normal text-slate-400"> / 5</span>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Lowest Dimension</span>
            <TrendingDown className="w-4 h-4 text-rose-500" />
          </div>
          <div className="mt-2 text-base sm:text-lg font-bold text-slate-900 truncate">
            {monthStats.lowestDim}
          </div>
        </div>
      </div>

      {/* AI Team Pulse Output */}
      {(teamPulse || pulseError) && (
        <div className="bg-white rounded-2xl border border-sky-200 shadow-sm p-5">
          {pulseError ? (
            <div className="flex items-start justify-between gap-3 text-xs sm:text-sm text-rose-700">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{pulseError}</span>
              </div>
              <button
                type="button"
                onClick={onOpenAISettings}
                className="text-xs font-semibold text-sky-700 underline shrink-0 cursor-pointer"
              >
                AI Settings
              </button>
            </div>
          ) : (
            teamPulse && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-sky-600" />
                    <h2 className="text-sm font-bold text-slate-900">
                      AI Team Pulse Report
                    </h2>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-100 font-medium">
                      {teamPulse.provider}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-slate-600">
                    Lowest Team Dimension:{" "}
                    <span className="text-rose-600">
                      {teamPulse.lowestDimension}
                    </span>
                  </span>
                </div>

                <p className="text-sm text-slate-800 font-medium bg-sky-50/60 border border-sky-100 rounded-xl p-3">
                  {teamPulse.headline}
                </p>

                <div className="grid md:grid-cols-3 gap-4 text-xs">
                  {/* Needs Attention */}
                  <div className="rounded-xl border border-rose-200/80 bg-rose-50/40 p-3.5 space-y-2.5">
                    <h3 className="font-bold text-rose-900 uppercase tracking-wide text-[11px]">
                      Needs Manager Attention
                    </h3>
                    {teamPulse.attentionNeeded.length === 0 ? (
                      <p className="text-slate-600">No urgent dips detected.</p>
                    ) : (
                      teamPulse.attentionNeeded.map((item, idx) => (
                        <div
                          key={idx}
                          className="bg-white rounded-lg p-2.5 border border-rose-100 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-slate-900">
                              {item.employeeName}
                            </span>
                            {item.employeeId && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleSelectEmployee(item.employeeId)
                                }
                                className="text-[11px] text-sky-700 font-semibold hover:underline cursor-pointer"
                              >
                                Review
                              </button>
                            )}
                          </div>
                          <p className="text-slate-600">{item.reason}</p>
                          <p className="text-rose-800 font-medium">
                            Action: {item.suggestedAction}
                          </p>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Top Performers */}
                  <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-3.5 space-y-2.5">
                    <h3 className="font-bold text-emerald-900 uppercase tracking-wide text-[11px]">
                      Standout Performers
                    </h3>
                    {teamPulse.topPerformers.map((p, idx) => (
                      <div
                        key={idx}
                        className="bg-white rounded-lg p-2.5 border border-emerald-100"
                      >
                        <div className="font-semibold text-slate-900">
                          {p.employeeName}
                        </div>
                        <p className="text-slate-600 mt-0.5">{p.highlight}</p>
                      </div>
                    ))}
                  </div>

                  {/* Talking Points */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2">
                    <h3 className="font-bold text-slate-800 uppercase tracking-wide text-[11px]">
                      1:1 & Standup Talking Points
                    </h3>
                    <ul className="space-y-2 list-disc pl-4 text-slate-700">
                      {teamPulse.managerTalkingPoints.map((pt, idx) => (
                        <li key={idx}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      )}

      {/* Main Split: 20-Employee Roster + Check-in Composer */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left: 20 Employees */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-sky-600" />
                Team Roster (20)
              </h2>
              <div className="flex gap-1">
                {(["all", "pending", "done"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStatusFilter(tab)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize transition cursor-pointer ${
                      statusFilter === tab
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search team..."
                  className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/30"
                />
              </div>
              <select
                value={deptFilter}
                onChange={(e) =>
                  setDeptFilter(e.target.value as Department | "All")
                }
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-700 focus:outline-none"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d === "All" ? "All Departments" : d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="max-h-[620px] overflow-y-auto divide-y divide-slate-100">
            {loadingReviews ? (
              <div className="p-8 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Loading team reviews from Supabase...
              </div>
            ) : filteredEmployees.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                No employees match the current filter.
              </div>
            ) : (
              filteredEmployees.map((emp) => {
                const monthRev = monthReviewsByEmp.get(emp.id);
                const latestRev = latestReviewByEmp.get(emp.id);
                const isSelected = emp.id === selectedEmployee.id;

                return (
                  <button
                    key={emp.id}
                    type="button"
                    onClick={() => handleSelectEmployee(emp.id)}
                    className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 transition cursor-pointer ${
                      isSelected
                        ? "bg-sky-50/80 border-l-4 border-l-sky-600"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                          isSelected
                            ? "bg-sky-600 text-white"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {emp.avatarInitials}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 truncate">
                          {emp.name}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {emp.title} · {emp.department}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                      {monthRev ? (
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${scoreBadgeClass(
                            Number(monthRev.overall_score)
                          )}`}
                        >
                          {Number(monthRev.overall_score).toFixed(1)} ★
                        </span>
                      ) : (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                          Pending
                        </span>
                      )}
                      {latestRev && !monthRev && (
                        <span className="text-[10px] text-slate-400">
                          Last: {Number(latestRev.overall_score).toFixed(1)} (
                          {latestRev.review_month})
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Review Form & Selected Employee History */}
        <div className="lg:col-span-7 space-y-6">
          <form
            onSubmit={handleSubmitReview}
            className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-5"
          >
            {/* Selected Employee Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-slate-900 text-white font-bold text-sm flex items-center justify-center">
                  {selectedEmployee.avatarInitials}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-slate-900">
                      {selectedEmployee.name}
                    </h2>
                    {existingForSelected && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Submitted for {selectedMonth} (editing)
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    {selectedEmployee.title} · {selectedEmployee.department}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <div className="text-[11px] font-medium text-slate-500 uppercase">
                  Overall Score
                </div>
                <div className="text-2xl font-bold text-sky-700">
                  {liveOverall}
                  <span className="text-xs font-normal text-slate-400">
                    {" "}
                    / 5.00
                  </span>
                </div>
              </div>
            </div>

            {/* 3 Dimension 1-5 Scorers */}
            <div className="space-y-4">
              {[
                {
                  label: "Output Quality",
                  desc: "Accuracy, SOP adherence, cold-chain compliance & deliverables",
                  value: outputQuality,
                  setter: setOutputQuality,
                },
                {
                  label: "Attendance",
                  desc: "Shift punctuality, reliability & schedule consistency",
                  value: attendance,
                  setter: setAttendance,
                },
                {
                  label: "Teamwork",
                  desc: "Shift handoffs, communication & cross-team collaboration",
                  value: teamwork,
                  setter: setTeamwork,
                },
              ].map((dim) => (
                <div
                  key={dim.label}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <div>
                      <div className="text-sm font-semibold text-slate-900">
                        {dim.label}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {dim.desc}
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-sky-700">
                      {dim.value}/5 · {SCORE_LABELS[dim.value]}
                    </span>
                  </div>

                  <div className="grid grid-cols-5 gap-2">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => dim.setter(num)}
                        className={`py-2 rounded-lg text-sm font-bold border transition cursor-pointer ${
                          dim.value === num
                            ? "bg-slate-900 border-slate-900 text-white shadow-xs"
                            : "bg-white border-slate-200 text-slate-700 hover:border-sky-400"
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Written Comment + AI Coach */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <label
                  htmlFor="manager-comment"
                  className="text-sm font-semibold text-slate-900 flex items-center gap-1.5"
                >
                  <MessageSquareText className="w-4 h-4 text-sky-600" />
                  Written Manager Comment
                </label>

                <button
                  type="button"
                  onClick={handleAnalyzeDraft}
                  disabled={analyzingDraft}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold transition cursor-pointer disabled:opacity-60"
                >
                  {analyzingDraft ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Wand2 className="w-3.5 h-3.5" />
                  )}
                  {analyzingDraft
                    ? "Checking Alignment..."
                    : "AI Coach: Check & Elevate"}
                </button>
              </div>

              <textarea
                id="manager-comment"
                rows={4}
                value={comment}
                onChange={(e) => {
                  setComment(e.target.value);
                  setAiEnhanced(false);
                }}
                placeholder="Write rough notes or full feedback (e.g., 'Good dispatch numbers, came late twice, needs better QA handoff')..."
                className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
              />
              {aiEnhanced && (
                <p className="mt-1 text-[11px] font-medium text-indigo-600 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Calibrated with AI Feedback Coach
                </p>
              )}
            </div>

            {/* AI Error */}
            {aiError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center justify-between gap-2">
                <span>{aiError}</span>
                <button
                  type="button"
                  onClick={onOpenAISettings}
                  className="font-semibold underline shrink-0 cursor-pointer"
                >
                  AI Settings
                </button>
              </div>
            )}

            {/* AI Draft Analysis Card */}
            {draftAnalysis && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-600" />
                    <span className="font-bold text-indigo-950">
                      AI Feedback Calibration
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white border border-indigo-200 text-indigo-700 font-medium">
                      {draftAnalysis.provider}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full font-semibold border ${
                        draftAnalysis.alignmentStatus === "aligned"
                          ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                          : draftAnalysis.alignmentStatus === "minor_gap"
                          ? "bg-amber-50 border-amber-200 text-amber-800"
                          : "bg-rose-50 border-rose-200 text-rose-700"
                      }`}
                    >
                      {draftAnalysis.alignmentStatus === "aligned"
                        ? "Score–Comment Aligned"
                        : draftAnalysis.alignmentStatus === "minor_gap"
                        ? "Minor Gap Detected"
                        : "Score–Comment Mismatch"}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700 font-semibold">
                      Clarity: {draftAnalysis.clarityScore}/10
                    </span>
                  </div>
                </div>

                <p className="text-slate-700">{draftAnalysis.alignmentNote}</p>

                {draftAnalysis.missingDimensions?.length > 0 && (
                  <div className="text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                    <span className="font-semibold">
                      Unaddressed notable dimensions:
                    </span>{" "}
                    {draftAnalysis.missingDimensions.join(", ")}
                  </div>
                )}

                <div className="bg-white rounded-lg border border-indigo-100 p-3 space-y-2">
                  <div className="font-semibold text-slate-800">
                    Suggested SBI-Framed Feedback:
                  </div>
                  <p className="text-slate-700 leading-relaxed text-[13px]">
                    {draftAnalysis.improvedComment}
                  </p>
                  {draftAnalysis.actionItems?.length > 0 && (
                    <div className="pt-1 border-t border-slate-100">
                      <span className="font-semibold text-slate-600">
                        Next-Month Action Items:
                      </span>
                      <ul className="list-disc pl-4 mt-1 text-slate-600 space-y-0.5">
                        {draftAnalysis.actionItems.map((act, i) => (
                          <li key={i}>{act}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setComment(draftAnalysis.improvedComment);
                      setAiEnhanced(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition cursor-pointer"
                  >
                    Use Refined Feedback
                  </button>
                </div>
              </div>
            )}

            {/* Save feedback message */}
            {saveMessage && (
              <div
                className={`p-3 rounded-xl text-xs font-medium border ${
                  saveMessage.type === "success"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : "bg-rose-50 border-rose-200 text-rose-700"
                }`}
              >
                {saveMessage.text}
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <span className="text-[11px] text-slate-400">
                Persists 1 row per employee per month to Supabase
              </span>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-5 py-2.5 transition cursor-pointer disabled:opacity-60 shadow-xs"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                {existingForSelected ? "Update Monthly Review" : "Submit Review"}
              </button>
            </div>
          </form>

          {/* Selected Employee Recent History */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
            <h3 className="text-sm font-bold text-slate-900 mb-3">
              {selectedEmployee.name}&apos;s Prior Check-Ins (
              {selectedEmpHistory.length})
            </h3>
            {selectedEmpHistory.length === 0 ? (
              <p className="text-xs text-slate-500">
                No prior reviews recorded in Supabase yet for{" "}
                {selectedEmployee.name}.
              </p>
            ) : (
              <div className="space-y-3">
                {selectedEmpHistory.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 text-xs space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">
                        {formatMonthLabel(rev.review_month)}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700">
                          Quality: <strong>{rev.output_quality}</strong>
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700">
                          Attendance: <strong>{rev.attendance}</strong>
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700">
                          Teamwork: <strong>{rev.teamwork}</strong>
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md border font-bold ${scoreBadgeClass(
                            Number(rev.overall_score)
                          )}`}
                        >
                          Avg {Number(rev.overall_score).toFixed(2)}
                        </span>
                      </div>
                    </div>
                    <p className="text-slate-700 leading-relaxed">
                      {rev.comment}
                    </p>
                    <div className="text-[11px] text-slate-400">
                      Logged {new Date(rev.created_at).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
