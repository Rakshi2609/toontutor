# ToonTutor — AI Cartoon Video Learning Studio

**ToonTutor** turns any STEM topic into a 5-scene animated cartoon lesson starring **Captain Nova** (retro-futuristic space-owl mentor) and **Pip** (curious cyber-fox sidekick), with expressive ElevenLabs voiceovers, synchronized accessible captions, and an interactive Scene 4 quiz checkpoint.

---

## Architecture Diagram

```
[ Next.js App Router (/frontend) ]
  ├── /          Landing & Quick Launch
  ├── /studio    Left Control Rail + 16:9 Stage + Accessibility Dock
  ├── /library   Saved Episodes (localStorage)
  └── /about     Architecture & Sponsor Stack
         │
         ▼  POST /api/generate-episode
[ FastAPI Backend (/backend) ]
  ├── 1. Adaption Labs Grounding (backend/data/adapted_stem_examples.jsonl)
  ├── 2. Gemini 2.5 Flash Director Agent (5-scene EpisodeScript + Scene 4 Quiz)
  └── 3. asyncio.gather Parallel Media Pipeline:
        ├── ElevenLabs (eleven_flash_v2_5, mp3_44100_128) -> audio_base64
        └── Muapi.ai (POST model -> GET predictions/{id}/result) -> video_url (or Instant Stage fallback)
```

---

## Sponsor & Technology Stack

- **Google Gemini 2.5 Flash (`google-genai`):** Structured Pydantic `EpisodeScript` generation.
- **Adaption Labs:** Age-calibrated, multilingual STEM misconception & analogy dataset (`backend/data/adapted_stem_examples.jsonl`).
- **ElevenLabs (`eleven_flash_v2_5`):** Dual-character voiceovers for Captain Nova and Pip (`mp3_44100_128`), with Web Speech API fallback.
- **Muapi.ai:** Async two-step AI video generation (`wan2.1-t2v`, `kling-v2.1-t2v`, `hailuo-t2v`) with BYOK `localStorage` support and Instant SVG Stage fallback.

---

## Setup & Running Locally

### 1. Backend (`/backend`)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Add GEMINI_API_KEY, ELEVENLABS_API_KEY, and optional MUAPI_API_KEY to .env
uvicorn main:app --port 8000 --reload
```

### 2. Frontend (`/frontend`)
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).
