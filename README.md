# ToonTutor — AI Cartoon Video Learning Studio

**ToonTutor** turns any STEM topic or uploaded study notes into a 5-scene animated cartoon lesson starring **Captain Nova** (space-owl mentor) and **Pip** (cyber-fox sidekick), with expressive ElevenLabs voiceovers, synchronized accessible captions, an interactive Scene 4 quiz checkpoint, and an Instagram-style **STEM Reels** feed.

---

## Architecture Diagram

```
[ Next.js App Router (/frontend) — Tactile Neo-Brutalist UI ]
  ├── /          Landing & Quick-Launch Episode Prompt Card
  ├── /studio    Control Rail (Topic, Textbook Upload, Cast/Voice, Render Mode) + 16:9 Stage + Accessibility Dock
  ├── /feed      STEM Reels (Vertical Snap-Scroll Concept Feed + Quick Reel Quiz)
  ├── /library   Saved Episodes (localStorage)
  └── /about     Architecture & Sponsor Stack
         │
         ▼  POST /api/generate-episode
[ FastAPI Backend (/backend) ]
  ├── 1. Adaption Labs Grounding (backend/data/adapted_stem_examples.jsonl)
  ├── 2. Gemini Director Agent (gemini-3.5-flash-lite -> multi-model + zero-crash fallback)
  └── 3. asyncio.gather Parallel Media Pipeline:
        ├── ElevenLabs (eleven_flash_v2_5, mp3_44100_128) -> audio_base64 (Web Speech fallback)
        └── Muapi.ai (POST model -> GET predictions/{id}/result) -> video_url (or Instant SVG Stage)
```

---

## Key Features

- **5-Scene Pedagogical Arc:** Hook → Student Misconception (Pip) → Analogy (Nova) → Interactive Scene 4 Quiz Checkpoint (with Pip's hints) → Mastery Celebration.
- **Favorite Character & Voice Picker:** Choose **Nova + Pip Duo**, **Only Nova**, or **Only Pip**, plus selectable ElevenLabs voice presets and distinct Web Speech fallback voices.
- **Textbook / Study Notes Upload:** Upload `.txt`, `.md`, `.csv`, or `.json` notes in `/studio` to ground the cartoon script directly in your material.
- **STEM Reels (`/feed`):** Vertical snap-scroll concept feed with category filters (`All`, `Biology`, `Physics`, `CS`, `My Episodes`), double-tap to like, and inline Quick Reel Quizzes.
- **Accessibility & Export Dock:** Scene scrubber (`1–5`), Speed (`0.8x`, `1.0x`, `1.25x`), **Bionic Reading Mode**, **Extra Dyslexia Spacing**, **High-Contrast Dark Mode**, and **Download Episode Pack** (script JSON + scene `.mp3`s).

---

## Sponsor & Technology Stack

- **Google Gemini (`google-genai`):** Structured Pydantic `EpisodeScript` generation (`gemini-3.5-flash-lite` with multi-model fallback).
- **Adaption Labs:** Age-calibrated, multilingual (`English`, `Hindi`, `Hinglish`) STEM misconception & analogy dataset (`backend/data/adapted_stem_examples.jsonl`).
- **ElevenLabs (`eleven_flash_v2_5`):** Dual-character voiceovers (`mp3_44100_128`, requires `Text to Speech` API key permission).
- **Muapi.ai:** Async two-step AI video generation (`wan2.1-t2v`, `kling-v2.1-t2v`, `hailuo-t2v`) with BYOK `localStorage` support and copyright-free topic-aware SVG `CartoonStage` fallback.

---

## Setup & Running Locally

### 1. Backend (`/backend`)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Add GEMINI_API_KEY, ELEVENLABS_API_KEY (with Text to Speech permission), and optional MUAPI_API_KEY
uvicorn main:app --port 8000 --reload
```

### 2. Frontend (`/frontend`)
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).
