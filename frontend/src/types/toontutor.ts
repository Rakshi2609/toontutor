export type GradeLevel = "Grades 1-4" | "Grades 5-8" | "Grades 9-12";
export type LanguageOption = "English" | "Hindi" | "Hinglish";
export type RenderMode = "muapi_video" | "instant_stage";
export type VideoModel = "wan-t2v" | "kling-t2v" | "hailuo-t2v";
export type FavoriteCharacter = "duo" | "nova" | "pip";
export type Speaker = "nova" | "pip";
export type Emotion = "excited" | "curious" | "explaining" | "celebrating";

export interface GenerateEpisodeRequest {
  topic: string;
  grade: GradeLevel;
  language: LanguageOption;
  render_mode: RenderMode;
  video_model: VideoModel;
  favorite_character?: FavoriteCharacter;
  nova_voice_id?: string;
  pip_voice_id?: string;
  source_text?: string;
  muapi_api_key?: string;
}

export interface SceneScript {
  scene_id: number;
  speaker: Speaker;
  emotion: Emotion;
  dialogue: string;
  video_prompt: string;
  visual_cue: string;
  quiz_question: string | null;
  quiz_options: string[] | null;
  correct_index: number | null;
  quiz_hints?: string[] | null;
}

export interface RenderedScene extends SceneScript {
  audio_base64?: string;
  video_url?: string | null;
}

export interface GenerateEpisodeResponse {
  id?: string;
  createdAt?: string;
  title: string;
  topic: string;
  grade: GradeLevel;
  language: LanguageOption;
  curriculum_standard?: string;
  learning_objective?: string;
  misconception_addressed?: string;
  render_mode_used: string;
  adaption_examples_used?: Record<string, unknown>[];
  scenes: RenderedScene[];
}

export interface StudioSettings {
  muapi_api_key: string;
}

export interface TrackedMaterial {
  id: string;
  filename: string;
  page_count: number;
  char_count: number;
  preview: string;
  extracted_text: string;
  uploaded_at: string;
  episodes_generated: number;
}
