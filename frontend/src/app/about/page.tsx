import React from "react";
import { ArrowRight, BookOpen, Cpu, Film, Volume2 } from "lucide-react";

const PIPELINE_STEPS = [
  {
    step: "01",
    title: "Adaption Labs Grounding",
    badge: "Dataset",
    color: "bg-[#34D399]",
    icon: BookOpen,
    description:
      "Matches the student's topic, grade level, and language against adapted_stem_examples.jsonl to inject real misconceptions and age-calibrated analogies.",
  },
  {
    step: "02",
    title: "Gemini 2.5 Flash Director",
    badge: "Structured JSON",
    color: "bg-[#2563EB] text-white",
    icon: Cpu,
    description:
      "Outputs a strict 5-scene EpisodeScript (Hook, Misconception, Analogy, Scene 4 Quiz Checkpoint, and Celebration) with visual cues and animation prompts.",
  },
  {
    step: "03",
    title: "ElevenLabs Voiceovers",
    badge: "eleven_flash_v2_5",
    color: "bg-[#FACC15]",
    icon: Volume2,
    description:
      "Synthesizes all 5 scenes in parallel via AsyncElevenLabs using distinct character voices for Captain Nova and Pip (with Web Speech fallback).",
  },
  {
    step: "04",
    title: "Muapi.ai + Instant Stage",
    badge: "Dual-Mode Video",
    color: "bg-[#FB7185]",
    icon: Film,
    description:
      "Runs Muapi.ai's async two-step video generation (POST + prediction polling) concurrently, or renders our interactive SVG comic stage out of the box.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6">
      <div className="space-y-3">
        <span className="inline-block rounded-full border-2 border-[#18181B] bg-[#FACC15] px-3.5 py-1 text-xs font-bold uppercase text-[#18181B]">
          Architecture &amp; Sponsor Stack
        </span>
        <h1 className="font-heading text-3xl font-bold sm:text-4xl">
          How ToonTutor Works Under the Hood
        </h1>
        <p className="max-w-2xl text-base text-[var(--muted-ink)]">
          A parallel, zero-crash pipeline combining structured LLM direction,
          multilingual STEM dataset grounding, expressive voice synthesis, and
          optional AI video clips.
        </p>
      </div>

      {/* Visual Flow Diagram */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
        {PIPELINE_STEPS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={item.step} className="relative flex flex-col">
              <div className="neo-card flex flex-1 flex-col justify-between gap-4 rounded-2xl p-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#18181B] ${item.color}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono-code rounded-full border-2 border-[#18181B] bg-[#FFFDF7] px-2.5 py-0.5 text-xs font-bold text-[#18181B]">
                      {item.step} • {item.badge}
                    </span>
                  </div>
                  <h2 className="font-heading text-xl font-bold">{item.title}</h2>
                  <p className="text-sm leading-relaxed text-[var(--muted-ink)]">
                    {item.description}
                  </p>
                </div>
              </div>
              {idx < PIPELINE_STEPS.length - 1 && (
                <div className="my-2 flex justify-center lg:hidden">
                  <ArrowRight className="h-5 w-5 rotate-90" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
