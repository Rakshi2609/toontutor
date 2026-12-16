"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flame,
  Heart,
  HelpCircle,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { CartoonStage } from "@/components/CartoonStage";
import { LIBRARY_STORAGE_KEY, SAMPLE_EPISODES } from "@/lib/sampleEpisodes";
import { Emotion, GenerateEpisodeResponse, Speaker } from "@/types/toontutor";

interface ReelItem {
  id: string;
  category: "Biology" | "CS" | "Physics" | "My Episodes";
  topic: string;
  grade: string;
  language: string;
  speaker: Speaker;
  emotion: Emotion;
  visualCue: string;
  hookLine: string;
  quickQuizQ: string;
  quickQuizOptions: [string, string];
  quickQuizCorrect: 0 | 1;
  videoUrl: string | null;
  audioBase64?: string;
  studioHref: string;
  badgeColor: string;
}

const BUILTIN_REELS: ReelItem[] = [
  {
    id: "reel-photosynthesis",
    category: "Biology",
    topic: "Photosynthesis",
    grade: "Grades 5-8",
    language: "Hinglish",
    speaker: "nova",
    emotion: "excited",
    visualCue: "6CO₂ + 6H₂O + Sunlight → C₆H₁₂O₆ + 6O₂",
    hookLine:
      "Roots mitti nahi khaati! Leaves ke chlorophyll ek green solar panel ki tarah sunlight pakad kar glucose banate hain.",
    quickQuizQ: "Plant ka main energy source kya hai?",
    quickQuizOptions: ["Sunlight via Chlorophyll", "Soil via Roots"],
    quickQuizCorrect: 0,
    videoUrl: null,
    studioHref: "/studio?sample=photosynthesis-hinglish",
    badgeColor: "bg-[#34D399]",
  },
  {
    id: "reel-binary-search",
    category: "CS",
    topic: "Binary Search",
    grade: "Grades 5-8",
    language: "English",
    speaker: "pip",
    emotion: "curious",
    visualCue: "1,000,000 sorted items → ~20 checks!",
    hookLine:
      "Why check a million items one by one? Sort the list once, open to the middle, and throw away half every single step!",
    quickQuizQ: "Binary Search ONLY works when the list is...",
    quickQuizOptions: ["Sorted", "Completely random"],
    quickQuizCorrect: 0,
    videoUrl: null,
    studioHref: "/studio?sample=binary-search-english",
    badgeColor: "bg-[#FACC15]",
  },
  {
    id: "reel-newton-3",
    category: "Physics",
    topic: "Newton's Third Law",
    grade: "Grades 9-12",
    language: "English",
    speaker: "nova",
    emotion: "explaining",
    visualCue: "F(A on B) = -F(B on A) • Different Objects!",
    hookLine:
      "Action and reaction never cancel out because they push on TWO different objects—the rocket pushes gas down, gas pushes rocket up!",
    quickQuizQ: "Why don't action & reaction cancel out?",
    quickQuizOptions: ["They act on 2 different objects", "Action is always bigger"],
    quickQuizCorrect: 0,
    videoUrl: null,
    studioHref: "/studio?sample=newtons-third-law",
    badgeColor: "bg-[#FB7185]",
  },
  {
    id: "reel-gravity",
    category: "Physics",
    topic: "Gravity & Free Fall",
    grade: "Grades 1-4",
    language: "English",
    speaker: "pip",
    emotion: "excited",
    visualCue: "g = 9.8 m/s² for ALL masses!",
    hookLine:
      "Heavy bowling balls and light marbles fall at the exact same speed in a vacuum—only air resistance slows down flat paper!",
    quickQuizQ: "In a vacuum (no air), which hits the ground first?",
    quickQuizOptions: ["Both hit together!", "The heavy bowling ball"],
    quickQuizCorrect: 0,
    videoUrl: null,
    studioHref: "/studio?topic=Gravity&grade=Grades+1-4&lang=English",
    badgeColor: "bg-[#2563EB] text-white",
  },
  {
    id: "reel-circuits",
    category: "Physics",
    topic: "Electric Circuits",
    grade: "Grades 5-8",
    language: "Hinglish",
    speaker: "nova",
    emotion: "celebrating",
    visualCue: "Closed Loop = Flowing Electrons!",
    hookLine:
      "Battery se current nikal kar bulb mein khatam nahi hota—electrons ek circular race track par energy dekar wapas laut-te hain!",
    quickQuizQ: "Bulb jalne ke liye circuit kaisa hona chahiye?",
    quickQuizOptions: ["Closed complete loop", "Open broken wire"],
    quickQuizCorrect: 0,
    videoUrl: null,
    studioHref: "/studio?topic=Electric+Circuits&grade=Grades+5-8&lang=Hinglish",
    badgeColor: "bg-[#FACC15]",
  },
];

export default function FeedPage() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [allReels, setAllReels] = useState<ReelItem[]>(BUILTIN_REELS);
  const [filter, setFilter] = useState<"All" | "Biology" | "CS" | "Physics" | "My Episodes">("All");
  const [activeIdx, setActiveIdx] = useState(0);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [mouthLevel, setMouthLevel] = useState(0);
  const [quizReelId, setQuizReelId] = useState<string | null>(null);
  const [quizPick, setQuizPick] = useState<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(LIBRARY_STORAGE_KEY);
      if (!raw) return;
      const saved: GenerateEpisodeResponse[] = JSON.parse(raw);
      const customReels: ReelItem[] = saved
        .filter((ep) => !Object.values(SAMPLE_EPISODES).some((s) => s.id === ep.id))
        .map((ep) => {
          const highlight = ep.scenes[2] || ep.scenes[0];
          const quizScene = ep.scenes[3];
          return {
            id: `saved-${ep.id || ep.title}`,
            category: "My Episodes",
            topic: ep.topic,
            grade: ep.grade,
            language: ep.language,
            speaker: highlight?.speaker || "nova",
            emotion: highlight?.emotion || "explaining",
            visualCue: highlight?.visual_cue || ep.title,
            hookLine: highlight?.dialogue || "",
            quickQuizQ: quizScene?.quiz_question || `Ready to master ${ep.topic}?`,
            quickQuizOptions: [
              quizScene?.quiz_options?.[quizScene.correct_index ?? 0] || "Core STEM rule applies",
              quizScene?.quiz_options?.find((_, i) => i !== (quizScene.correct_index ?? 0)) || "Pure guesswork",
            ],
            quickQuizCorrect: 0,
            videoUrl: highlight?.video_url || null,
            audioBase64: highlight?.audio_base64,
            studioHref: `/studio?saved=${encodeURIComponent(ep.id || "")}`,
            badgeColor: "bg-[#34D399]",
          };
        });
      if (customReels.length > 0) {
        setAllReels([...customReels, ...BUILTIN_REELS]);
      }
    } catch {
      // ignore
    }
  }, []);

  const reels = useMemo(() => {
    if (filter === "All") return allReels;
    return allReels.filter((r) => r.category === filter);
  }, [allReels, filter]);

  useEffect(() => {
    setActiveIdx(0);
    setQuizReelId(null);
    setQuizPick(null);
    containerRef.current?.scrollTo({ top: 0 });
  }, [filter]);

  useEffect(() => {
    const interval = setInterval(() => {
      setMouthLevel(0.25 + Math.random() * 0.75);
    }, 130);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    const active = reels[activeIdx];
    if (!voiceEnabled || !active) return;

    if (active.audioBase64) {
      const audio = new Audio(`data:audio/mp3;base64,${active.audioBase64}`);
      audio.play().catch(() => {});
      return () => audio.pause();
    }

    if ("speechSynthesis" in window) {
      const u = new SpeechSynthesisUtterance(active.hookLine);
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 1) {
        u.voice = active.speaker === "nova" ? voices[0] : voices[Math.min(1, voices.length - 1)];
      }
      u.rate = active.speaker === "pip" ? 1.08 : 0.96;
      u.pitch = active.speaker === "pip" ? 1.38 : 0.84;
      window.speechSynthesis.speak(u);
    }
  }, [activeIdx, voiceEnabled, reels]);

  const scrollToIdx = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(reels.length - 1, nextIdx));
    setActiveIdx(clamped);
    setQuizReelId(null);
    setQuizPick(null);
    const el = containerRef.current;
    if (el) {
      el.scrollTo({ top: clamped * el.clientHeight, behavior: "smooth" });
    }
  };

  const handleScroll = () => {
    const el = containerRef.current;
    if (!el || el.clientHeight === 0) return;
    const idx = Math.round(el.scrollTop / el.clientHeight);
    if (idx !== activeIdx && idx >= 0 && idx < reels.length) {
      setActiveIdx(idx);
      setQuizReelId(null);
      setQuizPick(null);
    }
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col items-center px-4 py-6 sm:px-6">
      {/* Top Feed Header + Category Pills */}
      <div className="mb-3 flex w-full max-w-[440px] flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#18181B] bg-[#FB7185] text-[#18181B] shadow-[2px_2px_0px_#18181B]">
              <Flame className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-heading text-xl font-bold leading-none">
                STEM Reels
              </h1>
              <p className="text-xs font-bold text-[var(--muted-ink)]">
                Double-tap to like • {reels.length ? activeIdx + 1 : 0} / {reels.length}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setVoiceEnabled((v) => !v)}
            className={`neo-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold ${
              voiceEnabled
                ? "bg-[#34D399] text-[#18181B]"
                : "bg-white text-[#18181B]"
            }`}
          >
            {voiceEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            {voiceEnabled ? "Voice On" : "Muted"}
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["All", "Biology", "Physics", "CS", "My Episodes"] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`rounded-full border-2 border-[#18181B] px-3 py-1 text-xs font-bold ${
                filter === cat
                  ? "bg-[#FACC15] text-[#18181B] shadow-[2px_2px_0px_#18181B]"
                  : "bg-white text-[#18181B]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Snap-Scroll Reels Viewport */}
      <div className="relative flex w-full items-center justify-center gap-4">
        <div
          ref={containerRef}
          onScroll={handleScroll}
          className="h-[70vh] min-h-[500px] w-full max-w-[440px] snap-y snap-mandatory overflow-y-scroll rounded-2xl border-[3px] border-[#18181B] bg-[#111827] shadow-[6px_6px_0px_#18181B]"
        >
          {reels.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center p-6 text-center text-white">
              <p className="font-heading text-xl font-bold">No reels in {filter} yet</p>
              <Link
                href="/studio"
                className="neo-btn mt-4 rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-bold text-white"
              >
                Create One in Studio
              </Link>
            </div>
          ) : (
            reels.map((reel, idx) => {
              const isLiked = Boolean(likedIds[reel.id]);
              const isActive = idx === activeIdx;
              const quizOpen = quizReelId === reel.id;

              return (
                <div
                  key={reel.id}
                  onDoubleClick={() =>
                    setLikedIds((prev) => ({ ...prev, [reel.id]: true }))
                  }
                  className="relative flex h-full w-full shrink-0 snap-start flex-col justify-between overflow-hidden bg-[#111827]"
                >
                  <div className="absolute inset-0">
                    {reel.videoUrl ? (
                      <video
                        src={reel.videoUrl}
                        autoPlay={isActive}
                        muted
                        loop
                        playsInline
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <CartoonStage
                        speaker={reel.speaker}
                        emotion={reel.emotion}
                        visualCue={reel.visualCue}
                        sceneId={idx + 1}
                        isSpeaking={isActive}
                        mouthLevel={isActive ? mouthLevel : 0}
                        topic={reel.topic}
                      />
                    )}
                  </div>

                  {/* Top Topic Pill */}
                  <div className="relative z-10 flex items-center justify-between gap-2 p-4 pt-14">
                    <span
                      className={`rounded-full border-2 border-[#18181B] px-3 py-1 text-xs font-bold shadow-[2px_2px_0px_#18181B] ${reel.badgeColor}`}
                    >
                      {reel.topic}
                    </span>
                    <span className="rounded-full border-2 border-[#18181B] bg-white px-2.5 py-0.5 text-xs font-bold text-[#18181B]">
                      {reel.grade} • {reel.language}
                    </span>
                  </div>

                  {/* Inline Quick Quiz Popover */}
                  {quizOpen && (
                    <div className="relative z-20 mx-4 rounded-2xl border-2 border-[#18181B] bg-[#FFFDF7] p-4 text-[#18181B] shadow-[4px_4px_0px_#18181B]">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="rounded-full border border-[#18181B] bg-[#FACC15] px-2.5 py-0.5 text-[11px] font-bold">
                          QUICK REEL QUIZ
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setQuizReelId(null);
                            setQuizPick(null);
                          }}
                          className="rounded-lg border border-[#18181B] bg-white p-1"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="mb-2.5 text-sm font-bold">{reel.quickQuizQ}</p>
                      <div className="space-y-2">
                        {reel.quickQuizOptions.map((opt, oIdx) => {
                          const picked = quizPick === oIdx;
                          const right = oIdx === reel.quickQuizCorrect;
                          let cls = "bg-white";
                          if (picked && right) cls = "bg-[#34D399]";
                          if (picked && !right) cls = "bg-[#FB7185] text-white";
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => setQuizPick(oIdx)}
                              className={`neo-btn flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-bold ${cls}`}
                            >
                              <span>{opt}</span>
                              {picked && right && <CheckCircle2 className="h-4 w-4" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Bottom Overlay: Speech Bubble + Right Action Rail */}
                  <div className="relative z-10 flex items-end justify-between gap-3 p-4">
                    <div className="flex-1 rounded-2xl border-2 border-[#18181B] bg-[#FFFDF7] p-3.5 text-[#18181B] shadow-[4px_4px_0px_#18181B]">
                      <div className="mb-1 flex items-center gap-1.5 text-xs font-bold">
                        <Sparkles className="h-3.5 w-3.5 text-[#2563EB]" />
                        <span>{reel.speaker === "nova" ? "Captain Nova" : "Pip"}</span>
                      </div>
                      <p className="text-sm font-medium leading-snug">{reel.hookLine}</p>
                    </div>

                    <div className="flex flex-col items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setLikedIds((prev) => ({
                            ...prev,
                            [reel.id]: !prev[reel.id],
                          }))
                        }
                        aria-label="Like concept"
                        className={`neo-btn flex h-12 w-12 items-center justify-center rounded-full ${
                          isLiked
                            ? "bg-[#FB7185] text-[#18181B]"
                            : "bg-white text-[#18181B]"
                        }`}
                      >
                        <Heart className={`h-5 w-5 ${isLiked ? "fill-current" : ""}`} />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setQuizPick(null);
                          setQuizReelId(quizOpen ? null : reel.id);
                        }}
                        aria-label="Quick quiz"
                        className={`neo-btn flex h-12 w-12 items-center justify-center rounded-full ${
                          quizOpen
                            ? "bg-[#FACC15] text-[#18181B]"
                            : "bg-white text-[#18181B]"
                        }`}
                      >
                        <HelpCircle className="h-5 w-5" />
                      </button>

                      <Link
                        href={reel.studioHref}
                        title="Open 5-Scene Episode in Studio"
                        className="neo-btn flex h-12 w-12 items-center justify-center rounded-full bg-[#2563EB] text-white"
                      >
                        <Play className="h-5 w-5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Up / Down Reel Stepper */}
        <div className="hidden flex-col gap-3 sm:flex">
          <button
            type="button"
            onClick={() => scrollToIdx(activeIdx - 1)}
            disabled={activeIdx === 0}
            aria-label="Previous concept reel"
            className="neo-btn flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#18181B] disabled:opacity-40"
          >
            <ChevronUp className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={() => scrollToIdx(activeIdx + 1)}
            disabled={activeIdx >= reels.length - 1}
            aria-label="Next concept reel"
            className="neo-btn flex h-12 w-12 items-center justify-center rounded-full bg-[#FACC15] text-[#18181B] disabled:opacity-40"
          >
            <ChevronDown className="h-6 w-6" />
          </button>
        </div>
      </div>
    </div>
  );
}
