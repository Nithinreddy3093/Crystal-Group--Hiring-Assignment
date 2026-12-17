"use client";

import { useState } from "react";
import { X, Sparkles, KeyRound, CheckCircle2 } from "lucide-react";

interface AISettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  apiKey: string;
  provider: "gemini" | "groq";
  serverConfigured: boolean;
  onSave: (key: string, provider: "gemini" | "groq") => void;
}

export function AISettingsModal({
  isOpen,
  onClose,
  apiKey,
  provider,
  serverConfigured,
  onSave,
}: AISettingsModalProps) {
  const [draftKey, setDraftKey] = useState(apiKey);
  const [draftProvider, setDraftProvider] = useState<"gemini" | "groq">(
    provider
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200 text-sky-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Free AI API Settings
              </h3>
              <p className="text-xs text-slate-500">
                Uses Gemini Free Tier or Groq Free Tier
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {serverConfigured && !draftKey && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Server environment already has an AI key configured. You only need
            this if overriding with your own free key.
          </div>
        )}

        <div className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Free AI Provider
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDraftProvider("gemini")}
                className={`py-2 px-3 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                  draftProvider === "gemini"
                    ? "bg-sky-50 border-sky-500 text-sky-800"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                Google Gemini (Free)
              </button>
              <button
                type="button"
                onClick={() => setDraftProvider("groq")}
                className={`py-2 px-3 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                  draftProvider === "groq"
                    ? "bg-sky-50 border-sky-500 text-sky-800"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                Groq Llama 3.3 (Free)
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Optional Session API Key
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={draftKey}
                onChange={(e) => setDraftKey(e.target.value)}
                placeholder={
                  draftProvider === "gemini" ? "AIza..." : "gsk_..."
                }
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
              />
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500">
              Stored only in this browser tab&apos;s sessionStorage and sent via
              request header to <code>/api/ai</code>. Leave blank to use{" "}
              <code>.env.local</code>.
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2">
          {draftKey && (
            <button
              type="button"
              onClick={() => {
                setDraftKey("");
                onSave("", draftProvider);
                onClose();
              }}
              className="px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl cursor-pointer"
            >
              Clear Override
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(draftKey.trim(), draftProvider);
              onClose();
            }}
            className="px-4 py-2 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-xl cursor-pointer"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}
