"use client";

import { AlertTriangle, Database, Sparkles, Loader2 } from "lucide-react";

interface SetupBannerProps {
  health: {
    supabaseConfigured: boolean;
    supabaseTableReady: boolean;
    supabaseError: string | null;
    reviewCount: number;
  } | null;
  seeding: boolean;
  onSeed: () => void;
}

export function SetupBanner({ health, seeding, onSeed }: SetupBannerProps) {
  if (!health) return null;

  if (!health.supabaseConfigured) {
    return (
      <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm">
            <p className="font-semibold">Supabase environment keys not configured yet</p>
            <p className="text-amber-800 mt-0.5">
              Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
              <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to <code>.env.local</code>{" "}
              and run <code>supabase/schema.sql</code> in your Supabase SQL Editor.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!health.supabaseTableReady) {
    return (
      <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950 flex items-start gap-3">
        <Database className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm">
          <p className="font-semibold">
            Supabase connected, but <code>performance_reviews</code> table is missing
          </p>
          <p className="text-amber-800 mt-0.5">
            Run <code>supabase/schema.sql</code> in your Supabase SQL Editor, then
            refresh. ({health.supabaseError})
          </p>
        </div>
      </div>
    );
  }

  if (health.reviewCount === 0) {
    return (
      <div className="mb-6 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sky-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm">
            <p className="font-semibold">Supabase table is ready and empty</p>
            <p className="text-sky-800 mt-0.5">
              Load 22 realistic historical check-ins across the last 3 months so
              you can test timelines and AI Team Pulse immediately.
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={seeding}
          onClick={onSeed}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold shrink-0 transition cursor-pointer disabled:opacity-60"
        >
          {seeding && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          {seeding ? "Seeding..." : "Load Sample History"}
        </button>
      </div>
    );
  }

  return null;
}
