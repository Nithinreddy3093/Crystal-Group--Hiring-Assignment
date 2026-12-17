"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Snowflake,
  LogOut,
  Sparkles,
  RefreshCw,
} from "lucide-react";
import { LoginScreen } from "@/components/LoginScreen";
import { ManagerDashboard } from "@/components/ManagerDashboard";
import { EmployeeDashboard } from "@/components/EmployeeDashboard";
import { SetupBanner } from "@/components/SetupBanner";
import { AISettingsModal } from "@/components/AISettingsModal";
import { ALL_USERS } from "@/lib/team";
import { PerformanceReview, TeamMember } from "@/lib/types";

interface HealthState {
  supabaseConfigured: boolean;
  supabaseTableReady: boolean;
  supabaseError: string | null;
  reviewCount: number;
  aiConfigured: boolean;
  aiProvider: string | null;
}

export default function HomePage() {
  const [currentUser, setCurrentUser] = useState<TeamMember | null>(null);
  const [reviews, setReviews] = useState<PerformanceReview[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [health, setHealth] = useState<HealthState | null>(null);
  const [seeding, setSeeding] = useState(false);

  // Optional session AI key override
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiApiKey, setAiApiKey] = useState("");
  const [aiProvider, setAiProvider] = useState<"gemini" | "groq">("gemini");

  // Restore session login & AI override
  useEffect(() => {
    try {
      const savedUserId = sessionStorage.getItem("crystal_user_id");
      if (savedUserId) {
        const found = ALL_USERS.find((u) => u.id === savedUserId);
        if (found) setCurrentUser(found);
      }
      const savedKey = sessionStorage.getItem("crystal_ai_key") || "";
      const savedProv =
        (sessionStorage.getItem("crystal_ai_provider") as "gemini" | "groq") ||
        "gemini";
      setAiApiKey(savedKey);
      setAiProvider(savedProv);
    } catch {
      // ignore storage errors
    }
  }, []);

  const aiHeaders = useMemo<Record<string, string>>(() => {
    const headers: Record<string, string> = {};
    if (aiApiKey) {
      headers["x-ai-api-key"] = aiApiKey;
      headers["x-ai-provider"] = aiProvider;
    }
    return headers;
  }, [aiApiKey, aiProvider]);

  const fetchHealth = useCallback(async () => {
    try {
      const res = await fetch("/api/health", { headers: aiHeaders });
      if (res.ok) {
        const json = (await res.json()) as HealthState;
        setHealth(json);
      }
    } catch {
      // ignore
    }
  }, [aiHeaders]);

  const fetchReviews = useCallback(async (user: TeamMember | null) => {
    if (!user) return;
    setLoadingReviews(true);
    try {
      const url =
        user.role === "manager"
          ? "/api/reviews"
          : `/api/reviews?employeeId=${encodeURIComponent(user.id)}`;
      const res = await fetch(url);
      if (res.ok) {
        const json = await res.json();
        setReviews(json.reviews ?? []);
      } else {
        setReviews([]);
      }
    } catch {
      setReviews([]);
    } finally {
      setLoadingReviews(false);
    }
  }, []);

  useEffect(() => {
    fetchHealth();
  }, [fetchHealth]);

  useEffect(() => {
    if (currentUser) {
      fetchReviews(currentUser);
    }
  }, [currentUser, fetchReviews]);

  function handleLogin(user: TeamMember) {
    setCurrentUser(user);
    try {
      sessionStorage.setItem("crystal_user_id", user.id);
    } catch {
      // ignore
    }
  }

  function handleLogout() {
    setCurrentUser(null);
    setReviews([]);
    try {
      sessionStorage.removeItem("crystal_user_id");
    } catch {
      // ignore
    }
  }

  function handleSaveAISettings(key: string, provider: "gemini" | "groq") {
    setAiApiKey(key);
    setAiProvider(provider);
    try {
      if (key) {
        sessionStorage.setItem("crystal_ai_key", key);
        sessionStorage.setItem("crystal_ai_provider", provider);
      } else {
        sessionStorage.removeItem("crystal_ai_key");
      }
    } catch {
      // ignore
    }
  }

  async function handleSeedSample() {
    setSeeding(true);
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      if (res.ok) {
        await fetchHealth();
        await fetchReviews(currentUser);
      }
    } finally {
      setSeeding(false);
    }
  }

  return (
    <>
      {!currentUser ? (
        <LoginScreen
          onLogin={handleLogin}
          health={health}
          onOpenAISettings={() => setAiModalOpen(true)}
        />
      ) : (
        <div className="min-h-screen flex flex-col">
          {/* Top Navigation Bar */}
          <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-sky-600 text-white flex items-center justify-center shadow-xs">
                  <Snowflake className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-bold text-slate-900 text-sm sm:text-base">
                    Crystal People{" "}
                    <span className="text-sky-600">Lite</span>
                  </span>
                  <span className="hidden sm:inline text-xs text-slate-400 ml-2">
                    Crystal Group ·{" "}
                    {currentUser.role === "manager" ? "Manager" : "Employee"}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={() => {
                    fetchHealth();
                    fetchReviews(currentUser);
                  }}
                  title="Refresh Supabase data"
                  className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setAiModalOpen(true)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                    health?.aiConfigured || aiApiKey
                      ? "bg-sky-50 border-sky-200 text-sky-700 hover:bg-sky-100"
                      : "bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">
                    {health?.aiConfigured || aiApiKey
                      ? "AI Connected"
                      : "AI Setup"}
                  </span>
                </button>

                <div className="hidden md:flex items-center gap-2 pl-2 border-l border-slate-200">
                  <div className="w-8 h-8 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                    {currentUser.avatarInitials}
                  </div>
                  <div className="text-xs leading-tight">
                    <div className="font-semibold text-slate-900">
                      {currentUser.name}
                    </div>
                    <div className="text-slate-500 capitalize">
                      {currentUser.role}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Switch Role
                </button>
              </div>
            </div>
          </header>

          {/* Main Workspace */}
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
            <SetupBanner
              health={health}
              seeding={seeding}
              onSeed={handleSeedSample}
            />

            {currentUser.role === "manager" ? (
              <ManagerDashboard
                reviews={reviews}
                loadingReviews={loadingReviews}
                onReviewSaved={async () => {
                  await fetchHealth();
                  await fetchReviews(currentUser);
                }}
                aiHeaders={aiHeaders}
                onOpenAISettings={() => setAiModalOpen(true)}
              />
            ) : (
              <EmployeeDashboard
                user={currentUser}
                reviews={reviews}
                loadingReviews={loadingReviews}
                aiHeaders={aiHeaders}
                onOpenAISettings={() => setAiModalOpen(true)}
              />
            )}
          </main>
        </div>
      )}

      <AISettingsModal
        isOpen={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        apiKey={aiApiKey}
        provider={aiProvider}
        serverConfigured={Boolean(health?.aiConfigured)}
        onSave={handleSaveAISettings}
      />
    </>
  );
}
