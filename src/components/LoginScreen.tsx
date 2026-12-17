"use client";

import { useState } from "react";
import {
  Snowflake,
  ShieldCheck,
  UserCheck,
  ArrowRight,
  Sparkles,
  Database,
  Search,
} from "lucide-react";
import { EMPLOYEES, MANAGER_USER } from "@/lib/team";
import { TeamMember } from "@/lib/types";

interface LoginScreenProps {
  onLogin: (user: TeamMember) => void;
  health: {
    supabaseConfigured: boolean;
    supabaseTableReady: boolean;
    aiConfigured: boolean;
  } | null;
  onOpenAISettings: () => void;
}

export function LoginScreen({
  onLogin,
  health,
  onOpenAISettings,
}: LoginScreenProps) {
  const [selectedEmpId, setSelectedEmpId] = useState<string>("emp-02");
  const [search, setSearch] = useState("");

  const filteredEmployees = EMPLOYEES.filter(
    (e) =>
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.department.toLowerCase().includes(search.toLowerCase()) ||
      e.title.toLowerCase().includes(search.toLowerCase())
  );

  const chosenEmployee =
    EMPLOYEES.find((e) => e.id === selectedEmpId) || EMPLOYEES[0];

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gradient-to-br from-slate-50 via-sky-50/40 to-indigo-50/40 px-4 py-8 sm:px-6">
      <div className="max-w-5xl w-full mx-auto my-auto">
        {/* Brand Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white border border-sky-200 shadow-xs text-sky-800 text-xs font-semibold tracking-wide uppercase mb-4">
            <Snowflake className="w-4 h-4 text-sky-600" />
            Crystal Group · Cold Chain Operations
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            Crystal People <span className="text-sky-600">Lite</span>
          </h1>
          <p className="mt-2.5 text-slate-600 max-w-xl mx-auto text-sm sm:text-base">
            Monthly performance check-ins for our 20-person team. Select a role
            below for instant prototype access.
          </p>
        </div>

        {/* Status pills */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-8 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-medium ${
              health?.supabaseTableReady
                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                : "bg-amber-50 border-amber-200 text-amber-800"
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            {health === null
              ? "Checking Supabase..."
              : health.supabaseTableReady
              ? "Supabase Connected"
              : health.supabaseConfigured
              ? "Supabase Table Setup Needed"
              : "Supabase Env Needed"}
          </span>

          {health?.aiConfigured ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-medium bg-sky-50 border-sky-200 text-sky-700">
              <Sparkles className="w-3.5 h-3.5" />
              AI Coach Connected
            </span>
          ) : (
            <button
              type="button"
              onClick={onOpenAISettings}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-medium transition cursor-pointer bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Configure Free AI Key
            </button>
          )}
        </div>

        {/* Two Role Cards */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Manager Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-7 flex flex-col justify-between hover:border-sky-300 transition">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 rounded-xl bg-sky-600 text-white flex items-center justify-center shadow-xs">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-100">
                  Role 1 · Manager
                </span>
              </div>

              <h2 className="text-xl font-bold text-slate-900">
                Manager Workspace
              </h2>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Score all 20 team members monthly across Output Quality,
                Attendance, and Teamwork, calibrate written feedback with AI, and
                spot team-wide trends.
              </p>

              <div className="mt-5 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-900 text-white font-semibold text-sm flex items-center justify-center shrink-0">
                  {MANAGER_USER.avatarInitials}
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-slate-900 truncate">
                    {MANAGER_USER.name}
                  </div>
                  <div className="text-xs text-slate-500 truncate">
                    {MANAGER_USER.title} · {MANAGER_USER.email}
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onLogin(MANAGER_USER)}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm py-3 px-4 transition cursor-pointer shadow-xs"
            >
              Sign in as Manager
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Employee Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-7 flex flex-col justify-between hover:border-sky-300 transition">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                  <UserCheck className="w-6 h-6" />
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                  Role 2 · Employee (20 Users)
                </span>
              </div>

              <h2 className="text-xl font-bold text-slate-900">
                Employee Timeline
              </h2>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                View your monthly score history and manager feedback in a clean
                chronological timeline, plus AI-powered 1:1 preparation.
              </p>

              <div className="mt-4 space-y-2.5">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filter 20 employees by name or dept..."
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400"
                  />
                </div>

                <select
                  aria-label="Select employee account"
                  value={selectedEmpId}
                  onChange={(e) => setSelectedEmpId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                >
                  {filteredEmployees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} — {emp.title} ({emp.department})
                    </option>
                  ))}
                </select>

                {/* Quick sample shortcuts */}
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  <span className="text-[11px] text-slate-500 self-center mr-1">
                    Quick pick:
                  </span>
                  {["emp-01", "emp-02", "emp-07"].map((id) => {
                    const emp = EMPLOYEES.find((e) => e.id === id);
                    if (!emp) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSelectedEmpId(id)}
                        className={`text-[11px] px-2 py-0.5 rounded-md border transition cursor-pointer ${
                          selectedEmpId === id
                            ? "bg-indigo-50 border-indigo-300 text-indigo-700 font-semibold"
                            : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        {emp.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onLogin(chosenEmployee)}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm py-3 px-4 transition cursor-pointer shadow-xs"
            >
              Sign in as {chosenEmployee.name.split(" ")[0]}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <footer className="text-center text-xs text-slate-400 mt-10">
        Crystal Group · Internal Performance Check-In Prototype · Hardcoded
        Demo Accounts (No Password Required)
      </footer>
    </div>
  );
}
