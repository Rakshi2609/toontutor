"use client";

import React, { useEffect, useState } from "react";
import { KeyRound, Save, X } from "lucide-react";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export const MUAPI_KEY_STORAGE = "toontutor_muapi_api_key";

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const [muapiKey, setMuapiKey] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (open && typeof window !== "undefined") {
      setMuapiKey(localStorage.getItem(MUAPI_KEY_STORAGE) || "");
      setSaved(false);
    }
  }, [open]);

  if (!open) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof window !== "undefined") {
      localStorage.setItem(MUAPI_KEY_STORAGE, muapiKey.trim());
    }
    setSaved(true);
    setTimeout(() => {
      onClose();
    }, 650);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Keys and Settings"
    >
      <div className="neo-card w-full max-w-md rounded-2xl p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#18181B] bg-[#FACC15] text-[#18181B]">
              <KeyRound className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-heading text-xl font-bold">Keys &amp; Settings</h2>
              <p className="text-xs text-[var(--muted-ink)]">
                BYOK pattern — stored locally in your browser
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="neo-btn inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#18181B] hover:bg-zinc-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label
              htmlFor="muapi-key-input"
              className="mb-1.5 block text-sm font-bold"
            >
              Muapi.ai API Key (Optional)
            </label>
            <input
              id="muapi-key-input"
              type="password"
              value={muapiKey}
              onChange={(e) => setMuapiKey(e.target.value)}
              placeholder="muapi_live_..."
              className="w-full rounded-xl border-2 border-[#18181B] bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
            <p className="mt-1.5 text-xs text-[var(--muted-ink)]">
              Forwarded per request when <strong>AI Video Clips (Muapi)</strong> is selected. Leave blank to use the Instant Animated Stage.
            </p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="neo-btn rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#18181B]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="neo-btn inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-bold text-white"
            >
              <Save className="h-4 w-4" />
              {saved ? "Saved!" : "Save Key"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
