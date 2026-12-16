"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Play, Trash2 } from "lucide-react";
import { GenerateEpisodeResponse } from "@/types/toontutor";
import { LIBRARY_STORAGE_KEY, SAMPLE_EPISODES } from "@/lib/sampleEpisodes";

export default function LibraryPage() {
  const [episodes, setEpisodes] = useState<GenerateEpisodeResponse[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(LIBRARY_STORAGE_KEY);
      if (raw) {
        const parsed: GenerateEpisodeResponse[] = JSON.parse(raw);
        if (parsed.length > 0) {
          setEpisodes(parsed);
          return;
        }
      }
    } catch {
      // ignore
    }
    const seeded = [
      SAMPLE_EPISODES["photosynthesis-hinglish"],
      SAMPLE_EPISODES["binary-search-english"],
    ];
    localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(seeded));
    setEpisodes(seeded);
  }, []);

  const handleDelete = (id?: string) => {
    if (!id) return;
    const next = episodes.filter((ep) => ep.id !== id);
    setEpisodes(next);
    localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(next));
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-3xl font-bold">Saved Episode Library</h1>
          <p className="text-sm text-[var(--muted-ink)]">
            Stored locally in your browser — click any lesson to replay in the Studio.
          </p>
        </div>
        <Link
          href="/studio"
          className="neo-btn rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-bold text-white"
        >
          + New Episode
        </Link>
      </div>

      {episodes.length === 0 ? (
        <div className="neo-card rounded-2xl p-10 text-center">
          <p className="font-heading text-xl font-bold">No saved episodes yet</p>
          <p className="mt-1 text-sm text-[var(--muted-ink)]">
            Generate a lesson in the Studio and it will automatically appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {episodes.map((ep) => (
            <div
              key={ep.id || ep.title}
              className="neo-card flex flex-col justify-between gap-4 rounded-2xl p-5"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                  <span className="rounded-full border-2 border-[#18181B] bg-[#FACC15] px-2.5 py-0.5 text-[#18181B]">
                    {ep.grade}
                  </span>
                  <span className="rounded-full border-2 border-[#18181B] bg-[#34D399] px-2.5 py-0.5 text-[#18181B]">
                    {ep.language}
                  </span>
                </div>
                <h2 className="font-heading text-xl font-bold">{ep.title}</h2>
                <p className="text-sm text-[var(--muted-ink)]">
                  Topic: <strong>{ep.topic}</strong> • {ep.scenes.length} Scenes
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <Link
                  href={`/studio?saved=${encodeURIComponent(ep.id || "")}`}
                  className="neo-btn flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-bold text-white"
                >
                  <Play className="h-4 w-4" />
                  Play in Studio
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(ep.id)}
                  aria-label={`Delete ${ep.title}`}
                  className="neo-btn inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#FB7185] text-[#18181B]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
