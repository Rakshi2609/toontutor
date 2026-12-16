"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Cpu, Eye, MessageSquareQuote, Play } from "lucide-react";
import { GradeLevel, LanguageOption } from "@/types/toontutor";

const SAMPLE_CARDS = [
  {
    key: "photosynthesis-hinglish",
    title: "Photosynthesis in Hinglish",
    subtitle: "Grades 5-8 • Hinglish • Solar Kitchen Analogy",
    headerBg: "bg-[#2563EB] text-white",
    badge: "Biology",
  },
  {
    key: "binary-search-english",
    title: "Binary Search Explained",
    subtitle: "Grades 5-8 • English • Dictionary Halving",
    headerBg: "bg-[#FACC15] text-[#18181B]",
    badge: "CS / Algorithms",
  },
  {
    key: "newtons-third-law",
    title: "Newton's Third Law",
    subtitle: "Grades 9-12 • English • Rocket Push-Back",
    headerBg: "bg-[#FB7185] text-[#18181B]",
    badge: "Physics",
  },
];

export default function HomePage() {
  const router = useRouter();
  const [topic, setTopic] = useState("Photosynthesis");
  const [grade, setGrade] = useState<GradeLevel>("Grades 5-8");
  const [language, setLanguage] = useState<LanguageOption>("English");

  const handleLaunch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    const params = new URLSearchParams({
      topic: topic.trim(),
      grade,
      lang: language,
    });
    router.push(`/studio?${params.toString()}`);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6">
      {/* Hero + Interactive Episode Prompt Card */}
      <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-6">
          <span className="inline-block rounded-full border-2 border-[#18181B] bg-[#FACC15] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#18181B] shadow-[2px_2px_0px_#18181B]">
            AI Cartoon Video Learning Studio
          </span>
          <h1 className="font-heading text-4xl font-bold leading-tight sm:text-5xl">
            Turn any STEM topic into a{" "}
            <span className="inline-block rounded-xl border-2 border-[#18181B] bg-[#2563EB] px-2.5 py-0.5 text-white shadow-[3px_3px_0px_#18181B]">
              5-scene cartoon
            </span>{" "}
            in seconds.
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-[var(--muted-ink)] sm:text-lg">
            Meet <strong>Captain Nova</strong> (your space-owl mentor) and{" "}
            <strong>Pip</strong> (your curious cyber-fox sidekick). Together
            they bust student misconceptions with expressive voices, accessible
            captions, and an interactive Scene 4 quiz checkpoint.
          </p>
        </div>

        <div className="lg:col-span-6">
          <form
            onSubmit={handleLaunch}
            className="neo-card space-y-4 rounded-2xl p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-bold">
                Quick-Launch Episode
              </h2>
              <span className="font-mono-code rounded-full border-2 border-[#18181B] bg-[#34D399] px-2.5 py-0.5 text-xs font-bold text-[#18181B]">
                5 Scenes + Quiz
              </span>
            </div>

            <div>
              <label
                htmlFor="hero-topic"
                className="mb-1.5 block text-sm font-bold"
              >
                What STEM topic should Nova &amp; Pip teach?
              </label>
              <input
                id="hero-topic"
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Gravity, Electric Circuits, DNA Replication..."
                className="w-full rounded-xl border-2 border-[#18181B] bg-white px-4 py-3 text-sm font-medium text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="hero-grade"
                  className="mb-1.5 block text-sm font-bold"
                >
                  Grade Level
                </label>
                <select
                  id="hero-grade"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value as GradeLevel)}
                  className="w-full rounded-xl border-2 border-[#18181B] bg-white px-3 py-2.5 text-sm font-bold text-[#18181B]"
                >
                  <option value="Grades 1-4">Grades 1-4</option>
                  <option value="Grades 5-8">Grades 5-8</option>
                  <option value="Grades 9-12">Grades 9-12</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="hero-lang"
                  className="mb-1.5 block text-sm font-bold"
                >
                  Language
                </label>
                <select
                  id="hero-lang"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as LanguageOption)}
                  className="w-full rounded-xl border-2 border-[#18181B] bg-white px-3 py-2.5 text-sm font-bold text-[#18181B]"
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Hinglish">Hinglish</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="neo-btn flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3.5 text-base font-bold text-white"
            >
              Launch Cartoon Studio
              <ArrowRight className="h-5 w-5" />
            </button>
          </form>
        </div>
      </section>

      {/* 3 One-Click Sample Episodes */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading text-2xl font-bold">
            One-Click Sample Episodes
          </h2>
          <span className="text-sm font-bold text-[var(--muted-ink)]">
            Instant playable previews — no API key needed
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {SAMPLE_CARDS.map((card) => (
            <Link
              key={card.key}
              href={`/studio?sample=${card.key}`}
              className="neo-card group flex flex-col overflow-hidden rounded-2xl transition-transform hover:-translate-y-0.5"
            >
              <div
                className={`flex items-center justify-between border-b-2 border-[#18181B] px-4 py-3 ${card.headerBg}`}
              >
                <span className="font-mono-code text-xs font-bold uppercase">
                  {card.badge}
                </span>
                <Play className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </div>
              <div className="flex flex-1 flex-col justify-between gap-3 p-5">
                <div>
                  <h3 className="font-heading text-lg font-bold">{card.title}</h3>
                  <p className="mt-1 text-sm text-[var(--muted-ink)]">
                    {card.subtitle}
                  </p>
                </div>
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full border-2 border-[#18181B] bg-[#FFFDF7] px-3 py-1 text-xs font-bold text-[#18181B]">
                  Play in Studio →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3-Card Feature Bento */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="neo-card rounded-2xl p-6">
          <span className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#18181B] bg-[#2563EB] text-white">
            <MessageSquareQuote className="h-5 w-5" />
          </span>
          <h3 className="font-heading text-lg font-bold">
            2-Character Dialogue (Nova &amp; Pip)
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted-ink)]">
            Pip asks real student misconceptions while Captain Nova breaks them
            down with age-calibrated analogies and a Scene 4 quiz checkpoint.
          </p>
        </div>

        <div className="neo-card rounded-2xl p-6">
          <span className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#18181B] bg-[#FACC15] text-[#18181B]">
            <Eye className="h-5 w-5" />
          </span>
          <h3 className="font-heading text-lg font-bold">
            WCAG &amp; Dyslexia Accessibility Bar
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted-ink)]">
            Atkinson Hyperlegible typography, one-click Bionic Reading, extra
            dyslexia caption spacing, speed controls, and High-Contrast Dark Mode.
          </p>
        </div>

        <div className="neo-card rounded-2xl p-6">
          <span className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#18181B] bg-[#34D399] text-[#18181B]">
            <Cpu className="h-5 w-5" />
          </span>
          <h3 className="font-heading text-lg font-bold">
            AI Video + Voice Pipeline
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted-ink)]">
            Gemini 2.5 Flash scripting, ElevenLabs dual-character voiceovers, and
            optional Muapi.ai video clips with Instant SVG Stage fallback.
          </p>
        </div>
      </section>
    </div>
  );
}
