"use client";

import React from "react";
import { Emotion, Speaker } from "@/types/toontutor";

interface CartoonStageProps {
  speaker: Speaker;
  emotion: Emotion;
  visualCue: string;
  sceneId: number;
  isSpeaking: boolean;
  mouthLevel: number; // 0..1
  topic?: string;
}

function TopicBackdropProps({ topic = "", visualCue = "" }: { topic?: string; visualCue?: string }) {
  const text = `${topic} ${visualCue}`.toLowerCase();

  if (text.includes("photo") || text.includes("leaf") || text.includes("plant") || text.includes("chlorophyll")) {
    return (
      <g opacity="0.9">
        {/* Smiling Cartoon Sun */}
        <circle cx="85" cy="70" r="28" fill="#FACC15" stroke="#18181B" strokeWidth="3.5" />
        <line x1="85" y1="28" x2="85" y2="36" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" />
        <line x1="85" y1="104" x2="85" y2="112" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" />
        <line x1="43" y1="70" x2="51" y2="70" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" />
        <line x1="119" y1="70" x2="127" y2="70" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" />
        {/* Cartoon Leaf */}
        <path
          d="M 550 110 C 570 55, 635 55, 650 95 C 630 135, 575 135, 550 110 Z"
          fill="#34D399"
          stroke="#18181B"
          strokeWidth="3.5"
        />
        <line x1="552" y1="108" x2="635" y2="95" stroke="#18181B" strokeWidth="2.5" />
      </g>
    );
  }

  if (text.includes("newton") || text.includes("rocket") || text.includes("force") || text.includes("gravity")) {
    return (
      <g opacity="0.9">
        {/* Cartoon Rocket */}
        <g transform="translate(570, 52) rotate(18)">
          <path
            d="M 20 0 C 34 18, 34 44, 30 60 L 10 60 C 6 44, 6 18, 20 0 Z"
            fill="#FB7185"
            stroke="#18181B"
            strokeWidth="3"
          />
          <circle cx="20" cy="28" r="6" fill="#60A5FA" stroke="#18181B" strokeWidth="2.5" />
          <polygon points="10,56 2,68 12,62" fill="#FACC15" stroke="#18181B" strokeWidth="2.5" />
          <polygon points="30,56 38,68 28,62" fill="#FACC15" stroke="#18181B" strokeWidth="2.5" />
        </g>
        {/* Planet */}
        <circle cx="88" cy="78" r="22" fill="#60A5FA" stroke="#18181B" strokeWidth="3" />
        <ellipse cx="88" cy="78" rx="34" ry="8" fill="none" stroke="#FACC15" strokeWidth="3" transform="rotate(-15 88 78)" />
      </g>
    );
  }

  if (text.includes("binary") || text.includes("search") || text.includes("sort") || text.includes("code")) {
    return (
      <g opacity="0.9">
        {/* Sorted Array Cartoon Blocks */}
        {[2, 5, 8, 13, 21].map((n, i) => (
          <g key={n} transform={`translate(${45 + i * 34}, 54)`}>
            <rect
              width="28"
              height="28"
              rx="6"
              fill={i === 2 ? "#FACC15" : "#FFFDF7"}
              stroke="#18181B"
              strokeWidth="2.5"
            />
            <text x="14" y="19" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#18181B">
              {n}
            </text>
          </g>
        ))}
      </g>
    );
  }

  // Default Space Lab Stars & Planet
  return (
    <g opacity="0.85">
      <circle cx="80" cy="72" r="20" fill="#2563EB" stroke="#18181B" strokeWidth="3" />
      <ellipse cx="80" cy="72" rx="32" ry="7" fill="none" stroke="#FACC15" strokeWidth="3" transform="rotate(-18 80 72)" />
      <polygon points="600,45 604,55 615,55 606,62 609,72 600,66 591,72 594,62 585,55 596,55" fill="#FACC15" stroke="#18181B" strokeWidth="2" />
    </g>
  );
}

export function CartoonStage({
  speaker,
  emotion,
  visualCue,
  sceneId,
  isSpeaking,
  mouthLevel,
  topic,
}: CartoonStageProps) {
  const novaActive = speaker === "nova";
  const pipActive = speaker === "pip";

  const novaMouthH = novaActive && isSpeaking ? 4 + mouthLevel * 12 : 4;
  const pipMouthH = pipActive && isSpeaking ? 4 + mouthLevel * 12 : 4;

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#111827] p-4 sm:p-6">
      {/* Subtle comic halftone dots + Copyright-free Cartoon STEM Backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage: "radial-gradient(#FACC15 1.2px, transparent 1.2px)",
          backgroundSize: "24px 24px",
        }}
      />
      <svg
        viewBox="0 0 700 394"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <TopicBackdropProps topic={topic} visualCue={visualCue} />
      </svg>

      {/* Top Comic Chalkboard Visual Cue Banner */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <span className="font-mono-code rounded-full border-2 border-[#18181B] bg-[#FACC15] px-3 py-1 text-xs font-bold text-[#18181B] shadow-[2px_2px_0px_#18181B]">
          SCENE {sceneId}/5
        </span>

        <div className="max-w-[75%] rounded-xl border-2 border-[#18181B] bg-[#FFFDF7] px-4 py-1.5 text-center shadow-[3px_3px_0px_#18181B]">
          <p className="font-mono-code truncate text-xs font-bold text-[#18181B] sm:text-sm">
            {visualCue}
          </p>
        </div>
      </div>

      {/* Characters Row: Captain Nova (Left) & Pip (Right) */}
      <div className="relative z-10 my-auto grid grid-cols-2 items-end gap-4 px-2 sm:px-8">
        {/* Captain Nova — Space-Owl in Electric Cobalt Visor */}
        <div
          className={`flex flex-col items-center transition-transform duration-300 ${
            novaActive ? "scale-105 opacity-100" : "scale-90 opacity-60"
          }`}
        >
          <div className="mb-1 rounded-full border-2 border-[#18181B] bg-[#2563EB] px-3 py-0.5 text-xs font-bold text-white shadow-[2px_2px_0px_#18181B]">
            Captain Nova {novaActive ? `• ${emotion}` : ""}
          </div>
          <svg
            viewBox="0 0 180 180"
            className="h-32 w-32 sm:h-44 sm:w-44"
            aria-label="Captain Nova, retro-futuristic space-owl"
          >
            {/* Owl Ears / Tuft */}
            <polygon
              points="46,48 64,22 76,46"
              fill="#1E3A8A"
              stroke="#18181B"
              strokeWidth="4"
            />
            <polygon
              points="134,48 116,22 104,46"
              fill="#1E3A8A"
              stroke="#18181B"
              strokeWidth="4"
            />
            {/* Body */}
            <rect
              x="44"
              y="46"
              width="92"
              height="108"
              rx="42"
              fill="#2563EB"
              stroke="#18181B"
              strokeWidth="4"
            />
            {/* Belly Badge */}
            <ellipse
              cx="90"
              cy="122"
              rx="28"
              ry="22"
              fill="#DBEAFE"
              stroke="#18181B"
              strokeWidth="3"
            />
            <circle cx="90" cy="122" r="8" fill="#FACC15" stroke="#18181B" strokeWidth="2.5" />
            {/* Wings */}
            <ellipse
              cx="36"
              cy="108"
              rx="14"
              ry="28"
              transform={novaActive && isSpeaking ? "rotate(-16 36 108)" : "rotate(-6 36 108)"}
              fill="#1D4ED8"
              stroke="#18181B"
              strokeWidth="4"
            />
            <ellipse
              cx="144"
              cy="108"
              rx="14"
              ry="28"
              transform={novaActive && isSpeaking ? "rotate(16 144 108)" : "rotate(6 144 108)"}
              fill="#1D4ED8"
              stroke="#18181B"
              strokeWidth="4"
            />
            {/* Electric Cobalt Visor */}
            <rect
              x="52"
              y="58"
              width="76"
              height="28"
              rx="12"
              fill="#60A5FA"
              stroke="#18181B"
              strokeWidth="4"
            />
            <circle cx="72" cy="72" r="6" fill="#18181B" />
            <circle cx="108" cy="72" r="6" fill="#18181B" />
            <circle cx="70" cy="70" r="2" fill="#FFFFFF" />
            <circle cx="106" cy="70" r="2" fill="#FFFFFF" />
            {/* Articulated Beak / Mouth */}
            <rect
              x="82"
              y="88"
              width="16"
              height={novaMouthH}
              rx="6"
              fill="#FACC15"
              stroke="#18181B"
              strokeWidth="3"
            />
          </svg>
        </div>

        {/* Pip — Cyber-Fox with Sunny Yellow Antenna */}
        <div
          className={`flex flex-col items-center transition-transform duration-300 ${
            pipActive ? "scale-105 opacity-100" : "scale-90 opacity-60"
          }`}
        >
          <div className="mb-1 rounded-full border-2 border-[#18181B] bg-[#FACC15] px-3 py-0.5 text-xs font-bold text-[#18181B] shadow-[2px_2px_0px_#18181B]">
            Pip {pipActive ? `• ${emotion}` : ""}
          </div>
          <svg
            viewBox="0 0 180 180"
            className="h-32 w-32 sm:h-44 sm:w-44"
            aria-label="Pip, energetic cyber-fox sidekick"
          >
            {/* Sunny Yellow Antenna */}
            <line x1="90" y1="38" x2="90" y2="14" stroke="#FACC15" strokeWidth="5" />
            <circle
              cx="90"
              cy="12"
              r="7"
              fill={pipActive && isSpeaking ? "#FB7185" : "#FACC15"}
              stroke="#18181B"
              strokeWidth="3"
            />
            {/* Fox Ears */}
            <polygon
              points="46,56 56,20 78,48"
              fill="#FB923C"
              stroke="#18181B"
              strokeWidth="4"
            />
            <polygon
              points="134,56 124,20 102,48"
              fill="#FB923C"
              stroke="#18181B"
              strokeWidth="4"
            />
            {/* Head + Body */}
            <rect
              x="48"
              y="46"
              width="84"
              height="104"
              rx="36"
              fill="#FB923C"
              stroke="#18181B"
              strokeWidth="4"
            />
            {/* White Fox Cheeks */}
            <ellipse
              cx="90"
              cy="94"
              rx="34"
              ry="18"
              fill="#FFFDF7"
              stroke="#18181B"
              strokeWidth="3"
            />
            {/* Eyes */}
            <circle cx="72" cy="74" r="6" fill="#18181B" />
            <circle cx="108" cy="74" r="6" fill="#18181B" />
            <circle cx="70" cy="72" r="2" fill="#FFFFFF" />
            <circle cx="106" cy="72" r="2" fill="#FFFFFF" />
            {/* Nose */}
            <polygon points="85,84 95,84 90,90" fill="#18181B" />
            {/* Articulated Mouth */}
            <rect
              x="81"
              y="93"
              width="18"
              height={pipMouthH}
              rx="6"
              fill="#FB7185"
              stroke="#18181B"
              strokeWidth="3"
            />
            {/* Chest Scarf */}
            <rect
              x="60"
              y="114"
              width="60"
              height="16"
              rx="8"
              fill="#FACC15"
              stroke="#18181B"
              strokeWidth="3"
            />
          </svg>
        </div>
      </div>

      {/* Bottom spacer for caption overlay */}
      <div className="h-12 sm:h-16" />
    </div>
  );
}
