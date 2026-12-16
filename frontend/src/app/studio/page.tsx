"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Film, FileText, Sparkles, Upload, Wand2, X } from "lucide-react";
import {
  FavoriteCharacter,
  GenerateEpisodeResponse,
  GradeLevel,
  LanguageOption,
  RenderMode,
  TrackedMaterial,
  VideoModel,
} from "@/types/toontutor";
import { LIBRARY_STORAGE_KEY, SAMPLE_EPISODES } from "@/lib/sampleEpisodes";
import { MUAPI_KEY_STORAGE } from "@/components/SettingsModal";
import { EpisodePlayer } from "@/components/EpisodePlayer";
import { AccessibilityBar } from "@/components/AccessibilityBar";

const TRACKED_MATERIALS_KEY = "toontutor_tracked_materials";

function saveEpisodeToLibrary(ep: GenerateEpisodeResponse) {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(LIBRARY_STORAGE_KEY);
    const existing: GenerateEpisodeResponse[] = raw ? JSON.parse(raw) : [];
    const withMeta: GenerateEpisodeResponse = {
      ...ep,
      id: ep.id || `ep-${Date.now()}`,
      createdAt: ep.createdAt || new Date().toISOString(),
    };
    const filtered = existing.filter((item) => item.id !== withMeta.id);
    localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify([withMeta, ...filtered].slice(0, 20)));
  } catch {
    // Ignore storage quota errors
  }
}

function StudioContent() {
  const searchParams = useSearchParams();

  const [topic, setTopic] = useState("Photosynthesis");
  const [grade, setGrade] = useState<GradeLevel>("Grades 5-8");
  const [language, setLanguage] = useState<LanguageOption>("English");
  const [renderMode, setRenderMode] = useState<RenderMode>("instant_stage");
  const [videoModel, setVideoModel] = useState<VideoModel>("wan-t2v");
  const [favoriteCharacter, setFavoriteCharacter] = useState<FavoriteCharacter>("duo");
  const [novaVoiceId, setNovaVoiceId] = useState("JBFqnCBsd6RMkjVDRZzb");
  const [pipVoiceId, setPipVoiceId] = useState("TX3LPaxmHKxFdv7VOQHJ");
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [sourceText, setSourceText] = useState("");
  const [activeMaterialId, setActiveMaterialId] = useState<string | null>(null);
  const [trackedMaterials, setTrackedMaterials] = useState<TrackedMaterial[]>([]);
  const [isExtractingPdf, setIsExtractingPdf] = useState(false);

  const [episode, setEpisode] = useState<GenerateEpisodeResponse | null>(null);
  const [currentSceneIdx, setCurrentSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);

  const [bionicReading, setBionicReading] = useState(false);
  const [dyslexiaSpacing, setDyslexiaSpacing] = useState(false);
  const [highContrast, setHighContrast] = useState(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState<1 | 2>(1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("high-contrast", highContrast);
  }, [highContrast]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(TRACKED_MATERIALS_KEY);
      if (raw) setTrackedMaterials(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  const handleGenerate = useCallback(
    async (override?: {
      topic?: string;
      grade?: GradeLevel;
      language?: LanguageOption;
    }) => {
      const targetTopic = (override?.topic ?? topic).trim();
      const targetGrade = override?.grade ?? grade;
      const targetLang = override?.language ?? language;

      if (!targetTopic) return;

      setErrorMsg(null);
      setIsGenerating(true);
      setGenerationStep(1);
      setIsPlaying(false);

      const stepTimer = setTimeout(() => setGenerationStep(2), 1800);

      try {
        const muapiKey =
          typeof window !== "undefined"
            ? localStorage.getItem(MUAPI_KEY_STORAGE) || undefined
            : undefined;

        const res = await fetch("/api/generate-episode", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            topic: targetTopic,
            grade: targetGrade,
            language: targetLang,
            render_mode: renderMode,
            video_model: videoModel,
            favorite_character: favoriteCharacter,
            nova_voice_id: novaVoiceId,
            pip_voice_id: pipVoiceId,
            source_text: sourceText.trim() || undefined,
            muapi_api_key: muapiKey,
          }),
        });

        if (!res.ok) {
          const errText = await res.text();
          throw new Error(errText || `Backend returned ${res.status}`);
        }

        const data: GenerateEpisodeResponse = await res.json();
        setEpisode(data);
        setCurrentSceneIdx(0);
        setIsPlaying(true);
        saveEpisodeToLibrary(data);

        if (activeMaterialId && typeof window !== "undefined") {
          setTrackedMaterials((prev) => {
            const updated = prev.map((m) =>
              m.id === activeMaterialId
                ? { ...m, episodes_generated: m.episodes_generated + 1 }
                : m
            );
            localStorage.setItem(TRACKED_MATERIALS_KEY, JSON.stringify(updated));
            return updated;
          });
        }
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : "Failed to generate episode."
        );
      } finally {
        clearTimeout(stepTimer);
        setIsGenerating(false);
      }
    },
    [topic, grade, language, renderMode, videoModel, favoriteCharacter, novaVoiceId, pipVoiceId, sourceText, activeMaterialId]
  );

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setIsExtractingPdf(true);
    try {
      let extractedText = "";
      let pageCount = 1;
      let charCount = 0;
      let preview = "";

      if (file.name.toLowerCase().endsWith(".pdf")) {
        const form = new FormData();
        form.append("file", file);
        const res = await fetch("/api/extract-pdf", { method: "POST", body: form });
        if (!res.ok) {
          const err = await res.text();
          throw new Error(err || "Failed to extract PDF");
        }
        const parsed = await res.json();
        extractedText = parsed.extracted_text;
        pageCount = parsed.page_count;
        charCount = parsed.char_count;
        preview = parsed.preview;
      } else {
        const raw = await file.text();
        extractedText = raw.slice(0, 12000);
        charCount = raw.length;
        preview = extractedText.slice(0, 140).replace(/\n/g, " ");
      }

      const material: TrackedMaterial = {
        id: `mat-${Date.now()}`,
        filename: file.name,
        page_count: pageCount,
        char_count: charCount,
        preview,
        extracted_text: extractedText,
        uploaded_at: new Date().toISOString(),
        episodes_generated: 0,
      };

      setSourceText(extractedText);
      setUploadedFileName(`${file.name} (${pageCount}p)`);
      setActiveMaterialId(material.id);

      setTrackedMaterials((prev) => {
        const next = [material, ...prev.filter((m) => m.filename !== file.name)].slice(0, 8);
        if (typeof window !== "undefined") {
          localStorage.setItem(TRACKED_MATERIALS_KEY, JSON.stringify(next));
        }
        return next;
      });

      if (!topic.trim() || topic === "Photosynthesis") {
        setTopic(file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " "));
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not read uploaded textbook."
      );
    } finally {
      setIsExtractingPdf(false);
    }
  };

  // Handle query params: ?sample=..., ?saved=..., or ?topic=...&grade=...&lang=...
  useEffect(() => {
    const sampleKey = searchParams.get("sample");
    const savedId = searchParams.get("saved");
    const qTopic = searchParams.get("topic");
    const qGrade = searchParams.get("grade") as GradeLevel | null;
    const qLang = searchParams.get("lang") as LanguageOption | null;

    if (sampleKey && SAMPLE_EPISODES[sampleKey]) {
      const ep = SAMPLE_EPISODES[sampleKey];
      setTopic(ep.topic);
      setGrade(ep.grade);
      setLanguage(ep.language);
      setEpisode(ep);
      setCurrentSceneIdx(0);
      setIsPlaying(true);
      return;
    }

    if (savedId && typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem(LIBRARY_STORAGE_KEY);
        const list: GenerateEpisodeResponse[] = raw ? JSON.parse(raw) : [];
        const found = list.find((item) => item.id === savedId);
        if (found) {
          setTopic(found.topic);
          setGrade(found.grade);
          setLanguage(found.language);
          setEpisode(found);
          setCurrentSceneIdx(0);
          setIsPlaying(true);
          return;
        }
      } catch {
        // ignore
      }
    }

    if (qTopic) {
      setTopic(qTopic);
      if (qGrade) setGrade(qGrade);
      if (qLang) setLanguage(qLang);
      handleGenerate({
        topic: qTopic,
        grade: qGrade || undefined,
        language: qLang || undefined,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        {/* Left Control Rail (340px on desktop) */}
        <aside className="neo-card w-full shrink-0 rounded-2xl p-5 lg:w-[340px]">
          <div className="mb-4 flex items-center justify-between">
            <h1 className="font-heading text-xl font-bold">Episode Studio</h1>
            <span className="rounded-full border-2 border-[#18181B] bg-[#34D399] px-2.5 py-0.5 text-xs font-bold text-[#18181B]">
              5 Scenes
            </span>
          </div>

          <div className="space-y-4">
            {/* Topic Textarea */}
            <div>
              <label htmlFor="studio-topic" className="mb-1.5 block text-sm font-bold">
                STEM Topic
              </label>
              <textarea
                id="studio-topic"
                rows={2}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Photosynthesis, Binary Search, Gravity..."
                className="w-full rounded-xl border-2 border-[#18181B] bg-white px-3.5 py-2.5 text-sm font-medium text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            {/* Textbook / PDF Upload + Tracked Materials */}
            <div className="space-y-2">
              <span className="block text-sm font-bold">
                Textbook / PDF Notes (Optional)
              </span>
              {uploadedFileName ? (
                <div className="flex items-center justify-between gap-2 rounded-xl border-2 border-[#18181B] bg-[#34D399] px-3 py-2 text-xs font-bold text-[#18181B]">
                  <span className="flex items-center gap-1.5 truncate">
                    <FileText className="h-4 w-4 shrink-0" />
                    <span className="truncate">{uploadedFileName}</span>
                  </span>
                  <button
                    type="button"
                    aria-label="Remove uploaded file"
                    onClick={() => {
                      setUploadedFileName(null);
                      setSourceText("");
                      setActiveMaterialId(null);
                    }}
                    className="rounded-lg border border-[#18181B] bg-white p-1"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ) : (
                <label className="neo-btn flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FFFDF7] px-3 py-2 text-xs font-bold text-[#18181B] hover:bg-zinc-100">
                  <Upload className="h-4 w-4" />
                  {isExtractingPdf ? "Extracting PDF..." : "Upload PDF / Notes (.pdf, .txt, .md)"}
                  <input
                    type="file"
                    accept=".pdf,.txt,.md,.csv,.json,application/pdf,text/plain"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              )}

              {trackedMaterials.length > 0 && (
                <div className="space-y-1 pt-1">
                  <span className="block text-[11px] font-bold text-[var(--muted-ink)]">
                    Tracked Textbooks ({trackedMaterials.length})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {trackedMaterials.slice(0, 3).map((mat) => (
                      <button
                        key={mat.id}
                        type="button"
                        onClick={() => {
                          setSourceText(mat.extracted_text);
                          setUploadedFileName(`${mat.filename} (${mat.page_count}p)`);
                          setActiveMaterialId(mat.id);
                          setTopic(mat.filename.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " "));
                        }}
                        className={`rounded-full border border-[#18181B] px-2.5 py-0.5 text-[11px] font-bold ${
                          activeMaterialId === mat.id
                            ? "bg-[#FACC15] text-[#18181B]"
                            : "bg-white text-[#18181B]"
                        }`}
                      >
                        {mat.filename.slice(0, 18)} • {mat.episodes_generated} ep
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Favorite Character & Voice */}
            <div className="space-y-2">
              <span className="block text-sm font-bold">
                Favorite Character Cast
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "duo", label: "Nova + Pip" },
                    { id: "nova", label: "Only Nova" },
                    { id: "pip", label: "Only Pip" },
                  ] as const
                ).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setFavoriteCharacter(c.id)}
                    className={`neo-btn rounded-xl px-2 py-2 text-xs font-bold ${
                      favoriteCharacter === c.id
                        ? "bg-[#FB7185] text-[#18181B]"
                        : "bg-white text-[#18181B]"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-1.5 pt-1">
                <div>
                  <label htmlFor="nova-voice" className="mb-1 block text-[11px] font-bold">
                    Nova Voice
                  </label>
                  <select
                    id="nova-voice"
                    value={novaVoiceId}
                    onChange={(e) => setNovaVoiceId(e.target.value)}
                    className="w-full rounded-lg border-2 border-[#18181B] bg-white px-2 py-1.5 text-xs font-bold text-[#18181B]"
                  >
                    <option value="JBFqnCBsd6RMkjVDRZzb">George (Mentor)</option>
                    <option value="21m00Tcm4TlvDq8ikWAM">Rachel (Calm)</option>
                    <option value="pNInz6obpgDQGcFmaJgB">Adam (Deep)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="pip-voice" className="mb-1 block text-[11px] font-bold">
                    Pip Voice
                  </label>
                  <select
                    id="pip-voice"
                    value={pipVoiceId}
                    onChange={(e) => setPipVoiceId(e.target.value)}
                    className="w-full rounded-lg border-2 border-[#18181B] bg-white px-2 py-1.5 text-xs font-bold text-[#18181B]"
                  >
                    <option value="TX3LPaxmHKxFdv7VOQHJ">Liam (Energetic)</option>
                    <option value="IKne3meq5aSn9XLyUdCD">Charlie (Playful)</option>
                    <option value="EXAVITQu4vr4xnSDxMaL">Bella (Bright)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Grade Pills */}
            <div>
              <span className="mb-1.5 block text-sm font-bold">Grade Level</span>
              <div className="grid grid-cols-3 gap-1.5">
                {(["Grades 1-4", "Grades 5-8", "Grades 9-12"] as GradeLevel[]).map(
                  (g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGrade(g)}
                      className={`neo-btn rounded-xl px-2 py-2 text-xs font-bold ${
                        grade === g
                          ? "bg-[#FACC15] text-[#18181B]"
                          : "bg-white text-[#18181B]"
                      }`}
                    >
                      {g}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Language Pills */}
            <div>
              <span className="mb-1.5 block text-sm font-bold">Language</span>
              <div className="grid grid-cols-3 gap-1.5">
                {(["English", "Hindi", "Hinglish"] as LanguageOption[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguage(lang)}
                    className={`neo-btn rounded-xl px-2 py-2 text-xs font-bold ${
                      language === lang
                        ? "bg-[#2563EB] text-white"
                        : "bg-white text-[#18181B]"
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            {/* Render Mode Toggle */}
            <div>
              <span className="mb-1.5 block text-sm font-bold">Render Mode</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRenderMode("instant_stage")}
                  className={`neo-btn flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2.5 text-xs font-bold ${
                    renderMode === "instant_stage"
                      ? "bg-[#34D399] text-[#18181B]"
                      : "bg-white text-[#18181B]"
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Instant Stage
                </button>
                <button
                  type="button"
                  onClick={() => setRenderMode("muapi_video")}
                  className={`neo-btn flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2.5 text-xs font-bold ${
                    renderMode === "muapi_video"
                      ? "bg-[#FB7185] text-[#18181B]"
                      : "bg-white text-[#18181B]"
                  }`}
                >
                  <Film className="h-3.5 w-3.5" />
                  AI Video (Muapi)
                </button>
              </div>
            </div>

            {/* Video Model Dropdown */}
            {renderMode === "muapi_video" && (
              <div>
                <label htmlFor="video-model" className="mb-1.5 block text-sm font-bold">
                  Muapi Video Model
                </label>
                <select
                  id="video-model"
                  value={videoModel}
                  onChange={(e) => setVideoModel(e.target.value as VideoModel)}
                  className="w-full rounded-xl border-2 border-[#18181B] bg-white px-3 py-2.5 text-sm font-bold text-[#18181B]"
                >
                  <option value="wan-t2v">wan2.1-t2v (Fast Cartoon)</option>
                  <option value="kling-t2v">kling-v2.1-t2v (Cinematic)</option>
                  <option value="hailuo-t2v">hailuo-t2v (Expressive)</option>
                </select>
              </div>
            )}

            {/* Generate CTA */}
            <button
              type="button"
              disabled={isGenerating || !topic.trim()}
              onClick={() => handleGenerate()}
              className="neo-btn flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-3.5 text-sm font-bold text-white disabled:opacity-50"
            >
              <Wand2 className="h-4 w-4" />
              {isGenerating ? "Generating Episode..." : "Generate 5-Scene Episode"}
            </button>

            {errorMsg && (
              <div className="rounded-xl border-2 border-[#18181B] bg-[#FB7185] p-3 text-xs font-bold text-[#18181B]">
                {errorMsg}
              </div>
            )}
          </div>
        </aside>

        {/* Center 16:9 Stage + Bottom Accessibility Dock */}
        <section className="min-w-0 flex-1 space-y-4">
          {episode && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-heading text-2xl font-bold">{episode.title}</h2>
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="rounded-full border-2 border-[#18181B] bg-[#FACC15] px-3 py-1 text-[#18181B]">
                  {episode.grade}
                </span>
                <span className="rounded-full border-2 border-[#18181B] bg-white px-3 py-1 text-[#18181B]">
                  {episode.language}
                </span>
              </div>
            </div>
          )}

          <EpisodePlayer
            episode={episode}
            currentSceneIdx={currentSceneIdx}
            onSceneChange={setCurrentSceneIdx}
            isPlaying={isPlaying}
            onPlayingChange={setIsPlaying}
            playbackSpeed={playbackSpeed}
            bionicReading={bionicReading}
            dyslexiaSpacing={dyslexiaSpacing}
            isGenerating={isGenerating}
            generationStep={generationStep}
          />

          <AccessibilityBar
            episode={episode}
            currentSceneIdx={currentSceneIdx}
            onSceneSelect={(idx) => {
              setCurrentSceneIdx(idx);
              setIsPlaying(true);
            }}
            isPlaying={isPlaying}
            onTogglePlay={() => setIsPlaying((p) => !p)}
            playbackSpeed={playbackSpeed}
            onSpeedChange={setPlaybackSpeed}
            bionicReading={bionicReading}
            onToggleBionic={() => setBionicReading((b) => !b)}
            dyslexiaSpacing={dyslexiaSpacing}
            onToggleDyslexia={() => setDyslexiaSpacing((d) => !d)}
            highContrast={highContrast}
            onToggleHighContrast={() => setHighContrast((h) => !h)}
          />
        </section>
      </div>
    </div>
  );
}

export default function StudioPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-center font-heading text-xl font-bold">
          Loading ToonTutor Studio...
        </div>
      }
    >
      <StudioContent />
    </Suspense>
  );
}
