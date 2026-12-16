"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { KeyRound, Sparkles } from "lucide-react";
import { SettingsModal } from "./SettingsModal";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/studio", label: "Studio" },
  { href: "/feed", label: "Reels" },
  { href: "/library", label: "Library" },
  { href: "/about", label: "How It Works" },
];

export function Navbar() {
  const pathname = usePathname();
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b-2 border-[#18181B] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#18181B] bg-[#2563EB] text-white shadow-[2px_2px_0px_#18181B]">
              <Sparkles className="h-5 w-5" />
            </span>
            <span className="font-heading text-2xl font-bold tracking-tight">
              ToonTutor
            </span>
            <span className="hidden rounded-full border-2 border-[#18181B] bg-[#FACC15] px-2.5 py-0.5 text-xs font-bold text-[#18181B] sm:inline-block">
              STEM Studio
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="flex flex-wrap items-center gap-2">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex min-h-[40px] items-center rounded-full border-2 border-[#18181B] px-4 py-1.5 text-sm font-bold transition-transform active:translate-x-[1px] active:translate-y-[1px] ${
                    active
                      ? "bg-[#FACC15] text-[#18181B] shadow-[2px_2px_0px_#18181B]"
                      : "bg-white text-[#18181B] hover:bg-[#F4F4F5]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="neo-btn inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#2563EB] px-4 py-1.5 text-sm font-bold text-white"
            >
              <KeyRound className="h-4 w-4" />
              <span className="hidden sm:inline">Keys &amp; Settings</span>
              <span className="sm:hidden">Keys</span>
            </button>
          </nav>
        </div>
      </header>

      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
}
