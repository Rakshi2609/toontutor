import React from "react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t-2 border-[#18181B] bg-[var(--surface)] py-6">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-heading font-bold">ToonTutor</span>
          <span className="text-[var(--muted-ink)]">
            — AI Cartoon Video Learning Studio
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="rounded-full border-2 border-[#18181B] bg-[#FACC15] px-2.5 py-1 text-[#18181B]">
            Gemini 2.5 Flash
          </span>
          <span className="rounded-full border-2 border-[#18181B] bg-[#34D399] px-2.5 py-1 text-[#18181B]">
            ElevenLabs
          </span>
          <span className="rounded-full border-2 border-[#18181B] bg-[#FB7185] px-2.5 py-1 text-[#18181B]">
            Muapi.ai
          </span>
          <Link
            href="/about"
            className="rounded-full border-2 border-[#18181B] bg-white px-2.5 py-1 text-[#18181B] underline-offset-2 hover:underline"
          >
            Adaption Labs
          </Link>
        </div>
      </div>
    </footer>
  );
}
