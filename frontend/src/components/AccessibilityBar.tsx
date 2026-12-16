"use client";

import React from "react";
import { Download, Eye, Pause, Play, Sparkles, Type } from "lucide-react";
import { GenerateEpisodeResponse } from "@/types/toontutor";

interface AccessibilityBarProps {
  episode: GenerateEpisodeResponse | null;
  currentSceneIdx: number;
  onSceneSelect: (idx: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  playbackSpeed: number;
  onSpeedChange: (speed: number) => void;
  bionicReading: boolean;
  onToggleBionic: () => void;
  dyslexiaSpacing: boolean;
  onToggleDyslexia: () => void;
  highContrast: boolean;
  onToggleHighContrast: () => void;
}

export function AccessibilityBar({
  episode,
  currentSceneIdx,
  onSceneSelect,
  isPlaying,
  onTogglePlay,
  playbackSpeed,
  onSpeedChange,
  bionicReading,
  onToggleBionic,
  dyslexiaSpacing,
  onToggleDyslexia,
  highContrast,
  onToggleHighContrast,
}: AccessibilityBarProps) {
  const handleDownloadPack = () => {
    if (!episode) return;
    const pack = {
      title: episode.title,
      topic: episode.topic,
      grade: episode.grade,
      language: episode.language,
      render_mode_used: episode.render_mode_used,
      scenes: episode.scenes.map((s) => ({
        scene_id: s.scene_id,
        speaker: s.speaker,
        emotion: s.emotion,
        dialogue: s.dialogue,
        visual_cue: s.visual_cue,
        video_url: s.video_url,
        has_audio_mp3: Boolean(s.audio_base64),
        quiz_question: s.quiz_question,
        quiz_options: s.quiz_options,
        correct_index: s.correct_index,
      })),
    };

    const blob = new Blob([JSON.stringify(pack, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${episode.topic.toLowerCase().replace(/\s+/g, "-")}-episode-pack.json`;
    a.click();
    URL.revokeObjectURL(url);

    // Also trigger MP3 downloads if present
    episode.scenes.forEach((scene) => {
      if (!scene.audio_base64) return;
      const link = document.createElement("a");
      link.href = `data:audio/mp3;base64,${scene.audio_base64}`;
      link.download = `scene-${scene.scene_id}-${scene.speaker}.mp3`;
      link.click();
    });
  };

  return (
    <div className="neo-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3 sm:p-4">
      {/* Playback + Scene Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onTogglePlay}
          disabled={!episode}
          className="neo-btn inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-bold text-white disabled:opacity-40"
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {isPlaying ? "Pause" : "Play"}
        </button>

        <div className="flex items-center gap-1.5">
          {[0, 1, 2, 3, 4].map((idx) => (
            <button
              key={idx}
              type="button"
              disabled={!episode}
              onClick={() => onSceneSelect(idx)}
              className={`neo-btn h-10 w-10 rounded-xl text-sm font-bold disabled:opacity-40 ${
                currentSceneIdx === idx
                  ? "bg-[#FACC15] text-[#18181B]"
                  : "bg-white text-[#18181B]"
              }`}
            >
              {idx + 1}
            </button>
          ))}
        </div>

        {/* Speed Selector */}
        <div className="flex items-center gap-1 rounded-xl border-2 border-[#18181B] bg-white p-1 text-[#18181B]">
          {[0.8, 1.0, 1.25].map((spd) => (
            <button
              key={spd}
              type="button"
              onClick={() => onSpeedChange(spd)}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                playbackSpeed === spd
                  ? "bg-[#18181B] text-white"
                  : "hover:bg-zinc-100"
              }`}
            >
              {spd}x
            </button>
          ))}
        </div>
      </div>

      {/* Accessibility Toggles + Download Pack */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onToggleBionic}
          aria-pressed={bionicReading}
          className={`neo-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold ${
            bionicReading
              ? "bg-[#34D399] text-[#18181B]"
              : "bg-white text-[#18181B]"
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          Bionic Reading
        </button>

        <button
          type="button"
          onClick={onToggleDyslexia}
          aria-pressed={dyslexiaSpacing}
          className={`neo-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold ${
            dyslexiaSpacing
              ? "bg-[#FACC15] text-[#18181B]"
              : "bg-white text-[#18181B]"
          }`}
        >
          <Type className="h-3.5 w-3.5" />
          Dyslexia Spacing
        </button>

        <button
          type="button"
          onClick={onToggleHighContrast}
          aria-pressed={highContrast}
          className={`neo-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold ${
            highContrast
              ? "bg-[#FB7185] text-[#18181B]"
              : "bg-white text-[#18181B]"
          }`}
        >
          <Eye className="h-3.5 w-3.5" />
          High-Contrast
        </button>

        <button
          type="button"
          disabled={!episode}
          onClick={handleDownloadPack}
          className="neo-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#18181B] px-4 py-1.5 text-xs font-bold text-white disabled:opacity-40"
        >
          <Download className="h-3.5 w-3.5" />
          Download Episode Pack
        </button>
      </div>
    </div>
  );
}
