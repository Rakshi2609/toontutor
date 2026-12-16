"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, HelpCircle, Loader2, Sparkles, Volume2 } from "lucide-react";
import { GenerateEpisodeResponse } from "@/types/toontutor";
import { CartoonStage } from "./CartoonStage";

interface EpisodePlayerProps {
  episode: GenerateEpisodeResponse | null;
  currentSceneIdx: number;
  onSceneChange: (idx: number) => void;
  isPlaying: boolean;
  onPlayingChange: (playing: boolean) => void;
  playbackSpeed: number;
  bionicReading: boolean;
  dyslexiaSpacing: boolean;
  isGenerating: boolean;
  generationStep: 1 | 2;
}

function toBionicText(text: string): React.ReactNode {
  return text.split(/(\s+)/).map((token, idx) => {
    if (!token.trim()) return token;
    const splitAt = Math.max(1, Math.ceil(token.length / 2));
    return (
      <span key={idx}>
        <strong className="font-bold">{token.slice(0, splitAt)}</strong>
        {token.slice(splitAt)}
      </span>
    );
  });
}

export function EpisodePlayer({
  episode,
  currentSceneIdx,
  onSceneChange,
  isPlaying,
  onPlayingChange,
  playbackSpeed,
  bionicReading,
  dyslexiaSpacing,
  isGenerating,
  generationStep,
}: EpisodePlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [mouthLevel, setMouthLevel] = useState(0);
  const [quizOpen, setQuizOpen] = useState(false);
  const [selectedQuizIdx, setSelectedQuizIdx] = useState<number | null>(null);
  const [quizPassed, setQuizPassed] = useState(false);

  const currentScene = episode?.scenes[currentSceneIdx] ?? null;

  const audioSrc = useMemo(() => {
    if (!currentScene?.audio_base64) return null;
    return `data:audio/mp3;base64,${currentScene.audio_base64}`;
  }, [currentScene]);

  // Reset quiz when episode or scene changes
  useEffect(() => {
    setQuizOpen(false);
    setSelectedQuizIdx(null);
    if (currentSceneIdx !== 3) {
      setQuizPassed(false);
    }
  }, [episode, currentSceneIdx]);

  // Mouth animation loop while speaking
  useEffect(() => {
    if (!isPlaying || quizOpen) {
      setMouthLevel(0);
      return;
    }
    const interval = setInterval(() => {
      setMouthLevel(0.25 + Math.random() * 0.75);
    }, 120);
    return () => clearInterval(interval);
  }, [isPlaying, quizOpen]);

  // Sync audio & video playback per scene
  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    if (!episode || !currentScene || !isPlaying || quizOpen) {
      audioRef.current?.pause();
      videoRef.current?.pause();
      return;
    }

    if (videoRef.current && currentScene.video_url) {
      videoRef.current.playbackRate = playbackSpeed;
      videoRef.current.play().catch(() => {});
    }

    const handleSceneComplete = () => {
      if (currentScene.scene_id === 4 && currentScene.quiz_question && !quizPassed) {
        onPlayingChange(false);
        setQuizOpen(true);
        return;
      }
      if (currentSceneIdx < episode.scenes.length - 1) {
        onSceneChange(currentSceneIdx + 1);
      } else {
        onPlayingChange(false);
      }
    };

    if (audioSrc && audioRef.current) {
      const audio = audioRef.current;
      audio.src = audioSrc;
      audio.playbackRate = playbackSpeed;
      audio.onended = handleSceneComplete;
      audio.play().catch(() => {
        // Fallback timer if browser blocks autoplay
        timerRef.current = setTimeout(handleSceneComplete, Math.round(5500 / playbackSpeed));
      });
    } else if (typeof window !== "undefined" && "speechSynthesis" in window) {
      // Web Speech API fallback with distinct character voices when ELEVENLABS_API_KEY is not active
      const utterance = new SpeechSynthesisUtterance(currentScene.dialogue);
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 1) {
        utterance.voice = currentScene.speaker === "nova" ? voices[0] : voices[Math.min(1, voices.length - 1)];
      }
      utterance.rate = currentScene.speaker === "pip" ? Math.min(1.5, playbackSpeed * 1.08) : playbackSpeed * 0.96;
      utterance.pitch = currentScene.speaker === "pip" ? 1.38 : 0.84;
      utterance.onend = handleSceneComplete;
      utterance.onerror = () => {
        timerRef.current = setTimeout(handleSceneComplete, Math.round(5000 / playbackSpeed));
      };
      window.speechSynthesis.speak(utterance);
    } else {
      timerRef.current = setTimeout(handleSceneComplete, Math.round(5500 / playbackSpeed));
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [
    episode,
    currentScene,
    currentSceneIdx,
    isPlaying,
    playbackSpeed,
    audioSrc,
    quizOpen,
    quizPassed,
    onSceneChange,
    onPlayingChange,
  ]);

  const handleQuizOption = (idx: number) => {
    if (!currentScene) return;
    setSelectedQuizIdx(idx);
    if (idx === currentScene.correct_index) {
      setQuizPassed(true);
      setTimeout(() => {
        setQuizOpen(false);
        if (episode && currentSceneIdx < episode.scenes.length - 1) {
          onSceneChange(currentSceneIdx + 1);
          onPlayingChange(true);
        }
      }, 1100);
    }
  };

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl border-[3px] border-[#18181B] bg-[#111827] shadow-[6px_6px_0px_#18181B]">
      <audio ref={audioRef} className="hidden" />

      {/* Generating Overlay */}
      {isGenerating && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-4 bg-[#111827]/95 p-6 text-center text-white">
          <Loader2 className="h-10 w-10 animate-spin text-[#FACC15]" />
          <h3 className="font-heading text-2xl font-bold">
            Cooking Your Cartoon Lesson...
          </h3>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span
              className={`rounded-full border-2 border-[#18181B] px-4 py-1.5 text-sm font-bold ${
                generationStep === 1
                  ? "bg-[#FACC15] text-[#18181B]"
                  : "bg-[#34D399] text-[#18181B]"
              }`}
            >
              1. Scripting Nova &amp; Pip...
            </span>
            <span
              className={`rounded-full border-2 border-[#18181B] px-4 py-1.5 text-sm font-bold ${
                generationStep === 2
                  ? "bg-[#FACC15] text-[#18181B]"
                  : "bg-zinc-800 text-zinc-400"
              }`}
            >
              2. Generating Voices &amp; Visuals...
            </span>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!isGenerating && !currentScene && (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center text-white">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#18181B] bg-[#FACC15] text-[#18181B] shadow-[3px_3px_0px_#18181B]">
            <Sparkles className="h-7 w-7" />
          </span>
          <h3 className="font-heading text-2xl font-bold">
            Ready to Direct Your Episode
          </h3>
          <p className="max-w-md text-sm text-zinc-300">
            Enter any STEM topic on the left and click{" "}
            <strong className="text-[#FACC15]">Generate 5-Scene Episode</strong>{" "}
            to watch Captain Nova &amp; Pip bring it to life.
          </p>
        </div>
      )}

      {/* Active Scene Media */}
      {!isGenerating && currentScene && (
        <>
          {currentScene.video_url ? (
            <video
              ref={videoRef}
              src={currentScene.video_url}
              muted
              loop
              playsInline
              className="h-full w-full object-cover"
            />
          ) : (
            <CartoonStage
              speaker={currentScene.speaker}
              emotion={currentScene.emotion}
              visualCue={currentScene.visual_cue}
              sceneId={currentScene.scene_id}
              isSpeaking={isPlaying && !quizOpen}
              mouthLevel={mouthLevel}
              topic={episode?.topic}
            />
          )}

          {/* Synchronized Karaoke Caption Bubble */}
          <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 flex justify-center sm:inset-x-6 sm:bottom-4">
            <div
              className={`max-w-3xl rounded-xl border-2 border-[#18181B] bg-[#FFFDF7] px-4 py-2.5 text-[#18181B] shadow-[4px_4px_0px_#18181B] ${
                dyslexiaSpacing ? "dyslexia-captions text-base sm:text-lg" : "text-sm sm:text-base"
              }`}
            >
              <div className="mb-0.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wide">
                <span
                  className={`rounded-full border border-[#18181B] px-2 py-0.5 ${
                    currentScene.speaker === "nova"
                      ? "bg-[#2563EB] text-white"
                      : "bg-[#FACC15] text-[#18181B]"
                  }`}
                >
                  {currentScene.speaker === "nova" ? "Captain Nova" : "Pip"}
                </span>
                {!currentScene.audio_base64 && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500">
                    <Volume2 className="h-3 w-3" /> Web Speech
                  </span>
                )}
              </div>
              <p>
                {bionicReading
                  ? toBionicText(currentScene.dialogue)
                  : currentScene.dialogue}
              </p>
            </div>
          </div>

          {/* Scene 4 Interactive Quiz Overlay */}
          {quizOpen && currentScene.quiz_question && currentScene.quiz_options && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#111827]/90 p-4">
              <div className="neo-card w-full max-w-xl rounded-2xl p-5 text-[#18181B]">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#18181B] bg-[#FACC15] px-3 py-1 text-xs font-bold">
                    <HelpCircle className="h-4 w-4" />
                    SCENE 4 CHECKPOINT QUIZ
                  </span>
                  <span className="font-mono-code text-xs font-bold text-zinc-600">
                    Pip&apos;s Challenge
                  </span>
                </div>

                <h4 className="font-heading mb-4 text-lg font-bold sm:text-xl">
                  {currentScene.quiz_question}
                </h4>

                <div className="space-y-2.5">
                  {currentScene.quiz_options.map((opt, idx) => {
                    const letters = ["A", "B", "C"];
                    const isSelected = selectedQuizIdx === idx;
                    const isCorrect = idx === currentScene.correct_index;

                    let bg = "bg-white hover:bg-zinc-50";
                    if (isSelected && isCorrect) bg = "bg-[#34D399]";
                    if (isSelected && !isCorrect) bg = "bg-[#FB7185] text-white";

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleQuizOption(idx)}
                        className={`neo-btn flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-bold ${bg}`}
                      >
                        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-[#18181B] bg-[#FFFDF7] text-xs font-bold text-[#18181B]">
                          {letters[idx]}
                        </span>
                        <span className="flex-1">{opt}</span>
                        {isSelected && isCorrect && (
                          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#18181B]" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedQuizIdx !== null && (
                  <div className="mt-3 rounded-xl border-2 border-[#18181B] bg-[#FFFDF7] px-3.5 py-2.5 text-xs font-bold">
                    {selectedQuizIdx === currentScene.correct_index ? (
                      <span className="text-emerald-700">
                        {currentScene.quiz_hints?.[selectedQuizIdx] ||
                          "Awesome! Resuming Scene 5 celebration..."}
                      </span>
                    ) : (
                      <span className="text-rose-700">
                        Pip&apos;s Hint:{" "}
                        {currentScene.quiz_hints?.[selectedQuizIdx] ||
                          "Not quite! Re-read Captain Nova's analogy and try again."}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
