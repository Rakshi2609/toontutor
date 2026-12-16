import asyncio
import base64
import io
import json
import logging
import os
from datetime import datetime, timezone
from pathlib import Path
from typing import Literal, Optional

import httpx
from dotenv import load_dotenv
from elevenlabs.client import AsyncElevenLabs
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from google.genai import types
from pydantic import BaseModel, Field
from pypdf import PdfReader

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("toontutor")

DATA_PATH = Path(__file__).parent / "data" / "adapted_stem_examples.jsonl"

MUAPI_MODEL_MAP = {
    "wan-t2v": "wan2.1-t2v",
    "kling-t2v": "kling-v2.1-t2v",
    "hailuo-t2v": "hailuo-t2v",
}

MUAPI_BASE_URL = "https://api.muapi.ai/api/v1"

CHARACTER_BIBLE = (
    "3D Pixar-grade animated cartoon, 16:9 widescreen, vibrant stylized sci-fi STEM classroom, "
    "rich volumetric rim lighting, shallow depth of field, smooth expressive character animation. "
    "Captain Nova is a warm teal-and-cobalt retro-futuristic space-owl mentor with a glowing electric-blue visor and gold flight badge. "
    "Pip is an energetic orange-and-white cyber-fox sidekick with a glowing sunny-yellow head antenna and cyan scarf. "
    "Keep exact character proportions, expressive eyes, and clean 3D cartoon shading."
)


class GenerateEpisodeRequest(BaseModel):
    topic: str = Field(..., min_length=1, max_length=200)
    grade: Literal["Grades 1-4", "Grades 5-8", "Grades 9-12"]
    language: Literal["English", "Hindi", "Hinglish"]
    render_mode: Literal["muapi_video", "instant_stage"] = "instant_stage"
    video_model: Literal["wan-t2v", "kling-t2v", "hailuo-t2v"] = "wan-t2v"
    favorite_character: Literal["duo", "nova", "pip"] = "duo"
    nova_voice_id: Optional[str] = None
    pip_voice_id: Optional[str] = None
    source_text: Optional[str] = Field(default=None, max_length=12000)
    muapi_api_key: Optional[str] = None
    gemini_api_key: Optional[str] = None
    elevenlabs_api_key: Optional[str] = None


class SceneScript(BaseModel):
    scene_id: int = Field(..., ge=1, le=5)
    speaker: Literal["nova", "pip"]
    emotion: Literal["excited", "curious", "explaining", "celebrating"]
    dialogue: str
    video_prompt: str
    visual_cue: str
    quiz_question: Optional[str] = None
    quiz_options: Optional[list[str]] = None
    correct_index: Optional[int] = None
    quiz_hints: Optional[list[str]] = None


class EpisodeScript(BaseModel):
    title: str
    curriculum_standard: str
    learning_objective: str
    misconception_addressed: str
    scenes: list[SceneScript]


class RenderedScene(SceneScript):
    audio_base64: str = ""
    video_url: Optional[str] = None


class GenerateEpisodeResponse(BaseModel):
    title: str
    topic: str
    grade: str
    language: str
    curriculum_standard: str
    learning_objective: str
    misconception_addressed: str
    render_mode_used: str
    adaption_examples_used: list[dict]
    scenes: list[RenderedScene]


class AskCharacterRequest(BaseModel):
    topic: str = Field(..., min_length=1, max_length=200)
    grade: Literal["Grades 1-4", "Grades 5-8", "Grades 9-12"]
    language: Literal["English", "Hindi", "Hinglish"]
    question: str = Field(..., min_length=1, max_length=400)
    scene_context: Optional[str] = None


class AskCharacterResponse(BaseModel):
    speaker: Literal["nova", "pip"]
    answer: str
    visual_cue: str
    audio_base64: Optional[str] = None


class ParentReportRequest(BaseModel):
    student_name: str = Field(default="Student", max_length=100)
    parent_contact: Optional[str] = Field(default=None, max_length=200)
    webhook_url: Optional[str] = None
    topic: str
    grade: str
    language: str
    curriculum_standard: str
    misconception_addressed: str
    scenes_completed: int = Field(default=5, ge=0, le=5)
    quiz_attempts: int = Field(default=1, ge=0)
    quiz_correct_first_try: bool = True
    curiosity_questions: list[str] = Field(default_factory=list)


class ParentReportResponse(BaseModel):
    generated_at: str
    student_name: str
    mastery_status: str
    summary_text: str
    whatsapp_share_text: str
    classroom_gradebook_row: dict
    webhook_dispatched: bool


app = FastAPI(title="ToonTutor API", version="1.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


def load_adaption_examples(topic: str, grade: str, language: str, limit: int = 3) -> list[dict]:
    """Load and rank Adaption Labs STEM examples matching topic, grade, and language."""
    if not DATA_PATH.exists():
        return []

    records: list[dict] = []
    with DATA_PATH.open("r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            try:
                records.append(json.loads(line))
            except json.JSONDecodeError:
                continue

    topic_lower = topic.lower()

    def score(rec: dict) -> tuple[int, int, int]:
        rec_topic = str(rec.get("topic", "")).lower()
        topic_match = 2 if rec_topic == topic_lower else (1 if any(w in rec_topic for w in topic_lower.split()) else 0)
        grade_match = 1 if rec.get("grade") == grade else 0
        lang_match = 1 if rec.get("language") == language else 0
        return (topic_match, grade_match, lang_match)

    ranked = sorted(records, key=score, reverse=True)
    return ranked[:limit]


def build_director_prompt(
    topic: str,
    grade: str,
    language: str,
    examples: list[dict],
    favorite_character: str = "duo",
    source_text: Optional[str] = None,
) -> str:
    examples_block = json.dumps(examples, ensure_ascii=False, indent=2)
    character_rule = (
        "Alternate between Captain Nova and Pip (Scenes 1,3,5: nova; Scenes 2,4: pip)."
        if favorite_character == "duo"
        else f'Feature "{favorite_character}" as the main host across all 5 scenes (speaker: "{favorite_character}").'
    )
    source_block = (
        f"\nUploaded Textbook / Study Material (ground all facts and analogies in this content):\n{source_text[:6000]}\n"
        if source_text and source_text.strip()
        else ""
    )
    return f"""You are the Lead Director for ToonTutor, an animated STEM cartoon studio starring two original copyright-safe characters:
1. Captain Nova (speaker: "nova"): A warm, encouraging retro-futuristic space-owl mentor in a glowing visor.
2. Pip (speaker: "pip"): An energetic, curious cyber-fox sidekick who voices common student misconceptions and hosts the Scene 4 quiz checkpoint.

Create a 5-scene cartoon lesson on:
- Topic: {topic}
- Target Grade: {grade}
- Spoken Language: {language}
- Cast Mode: {character_rule}
{source_block}
Adaption Labs Grounding Examples (use this pedagogical style, age-calibrated vocabulary, and misconception-busting approach):
{examples_block}

Strict Rules:
1. Populate curriculum_standard (e.g., "NGSS MS-LS1-6 / NCERT Class 7 Science"), learning_objective (1 crisp sentence), and misconception_addressed (1 crisp sentence).
2. Output exactly 5 scenes with scene_id 1 through 5.
3. Scene 1: Captain Nova introduces the topic with excitement.
4. Scene 2: Pip voices a common student misconception about {topic} (curious).
5. Scene 3: Captain Nova explains the core concept using a vivid, memorable analogy (explaining).
6. Scene 4: Pip hosts an interactive quiz checkpoint. Populate quiz_question, quiz_options (exactly 3 concise options), correct_index (0, 1, or 2), and quiz_hints (3 short 1-sentence hints—for the wrong options explain why it's a common trap; for the right option give a congratulatory note). All other scenes MUST have null for quiz_question, quiz_options, correct_index, and quiz_hints.
7. Scene 5: Captain Nova celebrates the student's mastery and summarizes the takeaway (celebrating).
8. Every dialogue must be a crisp 18-30 word spoken line in {language}.
9. Every visual_cue must be a concise formula, key rule, or takeaway banner (max 10 words).
10. Every video_prompt must be a vivid 3D Pixar-style cinematic animation prompt describing camera angle (e.g., medium close-up, dynamic orbit), lighting, and Captain Nova (space-owl in cobalt visor) or Pip (cyber-fox with yellow antenna) physically demonstrating {topic} with glowing 3D STEM props in the sci-fi lab.
"""


def build_demo_episode(
    topic: str, grade: str, language: str, examples: list[dict]
) -> EpisodeScript:
    """Zero-crash demo episode when GEMINI_API_KEY is not configured yet."""
    top_example = examples[0] if examples else {}
    misconception = top_example.get(
        "misconception",
        f"Many students think {topic} works by simple guesswork without underlying rules.",
    )
    analogy = top_example.get(
        "analogy",
        f"Think of {topic} like a well-choreographed space mission where every step follows a clear rule.",
    )
    return EpisodeScript(
        title=f"{topic}: Space Lab Mission ({language})",
        curriculum_standard=f"NGSS / NCERT Aligned • {grade}",
        learning_objective=f"Understand the core mechanism of {topic} and resolve common misconceptions.",
        misconception_addressed=misconception,
        scenes=[
            SceneScript(
                scene_id=1,
                speaker="nova",
                emotion="excited",
                dialogue=f"Welcome aboard Space Lab! Today we are exploring {topic} for {grade}. Ready to uncover how it really works, Pip?",
                video_prompt=f"{CHARACTER_BIBLE} Captain Nova welcoming students in the glowing lab for {topic}.",
                visual_cue=f"Mission Start: {topic}",
            ),
            SceneScript(
                scene_id=2,
                speaker="pip",
                emotion="curious",
                dialogue=f"Wait Captain Nova! I always heard this about {topic}: {misconception} Is that actually true?",
                video_prompt=f"{CHARACTER_BIBLE} Pip scratching his head curiously beside a hologram about {topic}.",
                visual_cue="Misconception Alert!",
            ),
            SceneScript(
                scene_id=3,
                speaker="nova",
                emotion="explaining",
                dialogue=f"Great catch, Pip! Here is the real secret: {analogy} That is why {topic} works so reliably!",
                video_prompt=f"{CHARACTER_BIBLE} Captain Nova projecting a glowing 3D analogy diagram of {topic}.",
                visual_cue=analogy[:65] + ("..." if len(analogy) > 65 else ""),
            ),
            SceneScript(
                scene_id=4,
                speaker="pip",
                emotion="curious",
                dialogue=f"Aha, that makes total sense! Quick checkpoint for our cadets: what is the key takeaway about {topic}?",
                video_prompt=f"{CHARACTER_BIBLE} Pip hosting an interactive holographic quiz checkpoint.",
                visual_cue="Checkpoint Quiz",
                quiz_question=f"Which statement best explains {topic}?",
                quiz_options=[
                    misconception[:80],
                    analogy[:80],
                    f"{topic} has no predictable pattern or rule.",
                ],
                correct_index=1,
                quiz_hints=[
                    "Careful! That's the exact misconception Pip had in Scene 2.",
                    "Spot on! You nailed Captain Nova's core analogy.",
                    "Not quite—STEM concepts follow consistent rules we can test!",
                ],
            ),
            SceneScript(
                scene_id=5,
                speaker="nova",
                emotion="celebrating",
                dialogue=f"Mission accomplished! You busted the {topic} myth and mastered the core idea. Keep asking bold questions, cadets!",
                video_prompt=f"{CHARACTER_BIBLE} Captain Nova and Pip celebrating with glowing confetti in the sci-fi lab.",
                visual_cue=f"Mastered: {topic}!",
            ),
        ],
    )


async def generate_script_with_gemini(
    topic: str,
    grade: str,
    language: str,
    examples: list[dict],
    override_gemini_key: Optional[str] = None,
    favorite_character: str = "duo",
    source_text: Optional[str] = None,
) -> EpisodeScript:
    gemini_key = (override_gemini_key or os.getenv("GEMINI_API_KEY") or "").strip()
    if not gemini_key:
        logger.info("GEMINI_API_KEY not set; serving zero-crash demo episode for %s", topic)
        return build_demo_episode(topic, grade, language, examples)

    client = genai.Client(api_key=gemini_key)
    prompt = build_director_prompt(
        topic, grade, language, examples, favorite_character, source_text
    )

    last_exc: Optional[Exception] = None
    for model_name in ("gemini-3.5-flash-lite", "gemini-2.5-flash-lite", "gemini-2.0-flash"):
        try:
            response = await client.aio.models.generate_content(
                model=model_name,
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=EpisodeScript,
                    temperature=0.7,
                ),
            )
            if response.text:
                script = EpisodeScript.model_validate_json(response.text)
                if len(script.scenes) == 5:
                    return script
        except Exception as exc:
            last_exc = exc
            logger.warning("Gemini model %s failed (%s); trying fallback", model_name, exc)

    logger.warning("All Gemini models unavailable (%s); serving zero-crash fallback episode for %s", last_exc, topic)
    return build_demo_episode(topic, grade, language, examples)


async def synthesize_voice(
    eleven_client: Optional[AsyncElevenLabs],
    text: str,
    speaker: Literal["nova", "pip"],
    nova_voice_id: str,
    pip_voice_id: str,
    semaphore: Optional[asyncio.Semaphore] = None,
) -> Optional[str]:
    if eleven_client is None or not text.strip():
        return None

    voice_id = nova_voice_id if speaker == "nova" else pip_voice_id

    async def _run() -> Optional[str]:
        try:
            audio_stream = eleven_client.text_to_speech.convert(
                voice_id=voice_id,
                text=text,
                model_id="eleven_flash_v2_5",
                output_format="mp3_44100_128",
            )
            chunks: list[bytes] = []
            async for chunk in audio_stream:
                if chunk:
                    chunks.append(chunk)
            if not chunks:
                return None
            return base64.b64encode(b"".join(chunks)).decode("ascii")
        except Exception as exc:
            logger.warning("ElevenLabs synthesis failed for speaker %s: %s", speaker, exc)
            return None

    if semaphore is not None:
        async with semaphore:
            return await _run()
    return await _run()


def _extract_muapi_video_url(payload: dict) -> Optional[str]:
    if not isinstance(payload, dict):
        return None
    for key in ("video_url", "output", "url"):
        val = payload.get(key)
        if isinstance(val, str) and val.startswith("http"):
            return val
        if isinstance(val, dict):
            nested = _extract_muapi_video_url(val)
            if nested:
                return nested
    outputs = payload.get("outputs")
    if isinstance(outputs, list) and outputs:
        first = outputs[0]
        if isinstance(first, str) and first.startswith("http"):
            return first
        if isinstance(first, dict):
            for key in ("url", "video_url"):
                val = first.get(key)
                if isinstance(val, str) and val.startswith("http"):
                    return val
    data = payload.get("data")
    if isinstance(data, dict):
        return _extract_muapi_video_url(data)
    return None


async def generate_muapi_scene_video(
    http_client: httpx.AsyncClient,
    muapi_key: str,
    model_key: str,
    scene: SceneScript,
) -> Optional[str]:
    model_endpoint = MUAPI_MODEL_MAP.get(model_key, "wan2.1-t2v")
    headers = {
        "x-api-key": muapi_key,
        "Content-Type": "application/json",
    }
    submit_url = f"{MUAPI_BASE_URL}/{model_endpoint}"
    payload = {
        "prompt": f"{CHARACTER_BIBLE} {scene.video_prompt}",
        "aspect_ratio": "16:9",
    }

    try:
        submit_resp = await http_client.post(submit_url, json=payload, headers=headers, timeout=30.0)
        if submit_resp.status_code >= 400:
            logger.warning(
                "Muapi submit failed (%s) for scene %s: %s",
                submit_resp.status_code,
                scene.scene_id,
                submit_resp.text[:300],
            )
            return None
        submit_data = submit_resp.json()
        request_id = submit_data.get("request_id") or submit_data.get("id")
        if not request_id:
            logger.warning("Muapi submit missing request_id for scene %s: %s", scene.scene_id, submit_data)
            return None

        poll_url = f"{MUAPI_BASE_URL}/predictions/{request_id}/result"
        for _ in range(60):
            await asyncio.sleep(2.0)
            poll_resp = await http_client.get(poll_url, headers={"x-api-key": muapi_key}, timeout=20.0)
            if poll_resp.status_code in {401, 403, 404}:
                logger.warning("Muapi permanent poll error (%s) for scene %s", poll_resp.status_code, scene.scene_id)
                return None
            if poll_resp.status_code >= 400:
                continue
            poll_data = poll_resp.json()
            status = str(poll_data.get("status", "")).lower()
            if status == "completed":
                return _extract_muapi_video_url(poll_data)
            if status in {"failed", "error", "canceled", "cancelled"}:
                logger.warning("Muapi generation failed for scene %s: %s", scene.scene_id, poll_data)
                return None
    except Exception as exc:
        logger.warning("Muapi video generation error on scene %s: %s", scene.scene_id, exc)
        return None

    return None


class ExtractPdfResponse(BaseModel):
    filename: str
    page_count: int
    char_count: int
    extracted_text: str
    preview: str


@app.post("/api/extract-pdf", response_model=ExtractPdfResponse)
async def extract_pdf(file: UploadFile = File(...)) -> ExtractPdfResponse:
    """Extract text from an uploaded PDF or text/markdown textbook file."""
    filename = file.filename or "study-notes"
    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    lower_name = filename.lower()
    if lower_name.endswith(".pdf"):
        try:
            reader = PdfReader(io.BytesIO(raw_bytes))
            pages = [page.extract_text() or "" for page in reader.pages]
            extracted = "\n\n".join(p.strip() for p in pages if p.strip())
            page_count = len(reader.pages)
        except Exception as exc:
            raise HTTPException(status_code=400, detail=f"Could not parse PDF: {exc}") from exc
    else:
        extracted = raw_bytes.decode("utf-8", errors="ignore").strip()
        page_count = 1

    if not extracted:
        raise HTTPException(status_code=400, detail="No readable text found in the uploaded file.")

    clipped = extracted[:12000]
    preview = clipped[:180].replace("\n", " ").strip() + ("..." if len(clipped) > 180 else "")

    return ExtractPdfResponse(
        filename=filename,
        page_count=page_count,
        char_count=len(extracted),
        extracted_text=clipped,
        preview=preview,
    )


@app.get("/health")
async def health_check() -> dict[str, str]:
    return {"status": "ok", "service": "toontutor-backend"}


@app.post("/api/generate-episode", response_model=GenerateEpisodeResponse)
async def generate_episode(req: GenerateEpisodeRequest) -> GenerateEpisodeResponse:
    examples = load_adaption_examples(req.topic, req.grade, req.language)
    script = await generate_script_with_gemini(
        req.topic,
        req.grade,
        req.language,
        examples,
        req.gemini_api_key,
        req.favorite_character,
        req.source_text,
    )

    eleven_key = (req.elevenlabs_api_key or os.getenv("ELEVENLABS_API_KEY") or "").strip()
    nova_voice_id = (req.nova_voice_id or os.getenv("NOVA_VOICE_ID") or "JBFqnCBsd6RMkjVDRZzb").strip()
    pip_voice_id = (req.pip_voice_id or os.getenv("PIP_VOICE_ID") or "TX3LPaxmHKxFdv7VOQHJ").strip()

    effective_muapi_key = (req.muapi_api_key or os.getenv("MUAPI_API_KEY") or "").strip()
    use_muapi = req.render_mode == "muapi_video" and bool(effective_muapi_key)
    tts_semaphore = asyncio.Semaphore(3)

    async with httpx.AsyncClient() as http_client:
        eleven_client = AsyncElevenLabs(api_key=eleven_key, httpx_client=http_client) if eleven_key else None
        audio_tasks = [
            synthesize_voice(
                eleven_client,
                scene.dialogue,
                scene.speaker,
                nova_voice_id,
                pip_voice_id,
                tts_semaphore,
            )
            for scene in script.scenes
        ]
        if use_muapi:
            video_tasks = [
                generate_muapi_scene_video(http_client, effective_muapi_key, req.video_model, scene)
                for scene in script.scenes
            ]
            audio_results, video_results = await asyncio.gather(
                asyncio.gather(*audio_tasks),
                asyncio.gather(*video_tasks),
            )
        else:
            audio_results = await asyncio.gather(*audio_tasks)
            video_results = [None] * len(script.scenes)

    rendered_scenes: list[RenderedScene] = []
    for scene, audio_b64, video_url in zip(script.scenes, audio_results, video_results):
        rendered_scenes.append(
            RenderedScene(
                **scene.model_dump(),
                audio_base64=audio_b64 or "",
                video_url=video_url,
            )
        )

    actual_mode = (
        "muapi_video"
        if use_muapi and any(s.video_url is not None for s in rendered_scenes)
        else "instant_stage"
    )

    return GenerateEpisodeResponse(
        title=script.title,
        topic=req.topic,
        grade=req.grade,
        language=req.language,
        curriculum_standard=script.curriculum_standard,
        learning_objective=script.learning_objective,
        misconception_addressed=script.misconception_addressed,
        render_mode_used=actual_mode,
        adaption_examples_used=examples,
        scenes=rendered_scenes,
    )


class RaiseHandAnswer(BaseModel):
    answer: str
    visual_cue: str


@app.post("/api/ask-character", response_model=AskCharacterResponse)
async def ask_character(req: AskCharacterRequest) -> AskCharacterResponse:
    """Allow a student to 'Raise Hand' mid-episode and get an in-character voiced reply from Captain Nova."""
    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not gemini_key:
        return AskCharacterResponse(
            speaker="nova",
            answer=f"Great question about {req.topic}! Even in demo mode, remember: always test your intuition against the core rule—add GEMINI_API_KEY in backend/.env for live AI answers.",
            visual_cue="Demo Mode Reply",
            audio_base64=None,
        )

    client = genai.Client(api_key=gemini_key)
    prompt = f"""You are Captain Nova, a warm, encouraging retro-futuristic space-owl STEM mentor.
A student in {req.grade} raised their hand during a lesson on "{req.topic}" (Language: {req.language}).
Current scene context: {req.scene_context or "General lesson"}
Student's question: "{req.question}"

Reply in character in {req.language} in 20-35 crisp, encouraging words, and provide a short visual_cue (max 8 words)."""

    try:
        response = await client.aio.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=RaiseHandAnswer,
                temperature=0.6,
                thinking_config=types.ThinkingConfig(thinking_budget=0),
            ),
        )
    except Exception as exc:
        logger.exception("Gemini Raise Hand call failed")
        raise HTTPException(status_code=502, detail=f"Gemini API error: {exc}") from exc

    if not response.text:
        raise HTTPException(status_code=502, detail="Gemini returned an empty reply.")

    parsed = RaiseHandAnswer.model_validate_json(response.text)

    eleven_key = os.getenv("ELEVENLABS_API_KEY", "").strip()
    nova_voice_id = os.getenv("NOVA_VOICE_ID", "JBFqnCBsd6RMkjVDRZzb").strip()
    pip_voice_id = os.getenv("PIP_VOICE_ID", "TX3LPaxmHKxFdv7VOQHJ").strip()

    async with httpx.AsyncClient() as http_client:
        eleven_client = AsyncElevenLabs(api_key=eleven_key, httpx_client=http_client) if eleven_key else None
        audio_b64 = await synthesize_voice(
            eleven_client, parsed.answer, "nova", nova_voice_id, pip_voice_id
        )

    return AskCharacterResponse(
        speaker="nova",
        answer=parsed.answer,
        visual_cue=parsed.visual_cue,
        audio_base64=audio_b64,
    )


@app.post("/api/parent-report", response_model=ParentReportResponse)
async def generate_parent_report(req: ParentReportRequest) -> ParentReportResponse:
    """Generate a parent-friendly learning digest and classroom gradebook row, with optional webhook dispatch."""
    now_iso = datetime.now(timezone.utc).isoformat()
    mastery_status = (
        "Mastered (First-Try Quiz Pass)"
        if req.quiz_correct_first_try and req.scenes_completed == 5
        else ("Completed with Guided Retry" if req.scenes_completed == 5 else "In Progress")
    )

    curiosity_note = (
        f"Curiosity highlights: {req.student_name} raised their hand to ask: "
        + " | ".join(f'"{q}"' for q in req.curiosity_questions)
        if req.curiosity_questions
        else f"{req.student_name} completed the interactive misconception checkpoint smoothly."
    )

    summary_text = (
        f"ToonTutor Learning Digest — {req.student_name}\n"
        f"Topic: {req.topic} ({req.grade}, {req.language})\n"
        f"Curriculum Alignment: {req.curriculum_standard}\n"
        f"Status: {mastery_status} ({req.scenes_completed}/5 scenes, {req.quiz_attempts} quiz attempt(s))\n"
        f"Misconception Busted: {req.misconception_addressed}\n"
        f"{curiosity_note}"
    )

    whatsapp_share_text = (
        f"🦉 *ToonTutor Progress Update for {req.student_name}*\n"
        f"📚 Topic: *{req.topic}* ({req.grade})\n"
        f"🎯 Alignment: {req.curriculum_standard}\n"
        f"✅ Status: *{mastery_status}*\n"
        f"💡 Key Concept Mastered: {req.misconception_addressed}\n"
        f"🙋 {curiosity_note}"
    )

    gradebook_row = {
        "student_name": req.student_name,
        "topic": req.topic,
        "grade": req.grade,
        "curriculum_standard": req.curriculum_standard,
        "scenes_completed": f"{req.scenes_completed}/5",
        "quiz_attempts": req.quiz_attempts,
        "first_try_accuracy": "100%" if req.quiz_correct_first_try else "Guided Retry",
        "raised_hand_questions": len(req.curiosity_questions),
        "timestamp_utc": now_iso,
    }

    webhook_dispatched = False
    if req.webhook_url and req.webhook_url.startswith(("http://", "https://")):
        try:
            async with httpx.AsyncClient() as client:
                resp = await client.post(
                    req.webhook_url,
                    json={
                        "student_name": req.student_name,
                        "parent_contact": req.parent_contact,
                        "summary_text": summary_text,
                        "gradebook_row": gradebook_row,
                    },
                    timeout=10.0,
                )
                webhook_dispatched = resp.status_code < 400
        except Exception as exc:
            logger.warning("Parent report webhook dispatch failed: %s", exc)

    return ParentReportResponse(
        generated_at=now_iso,
        student_name=req.student_name,
        mastery_status=mastery_status,
        summary_text=summary_text,
        whatsapp_share_text=whatsapp_share_text,
        classroom_gradebook_row=gradebook_row,
        webhook_dispatched=webhook_dispatched,
    )
