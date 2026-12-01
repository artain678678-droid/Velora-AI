export type ProjectType = 'music' | 'story' | 'video';

export interface ProjectRow {
  id: string;
  title: string;
  type: ProjectType;
  description: string | null;
  data: Record<string, unknown>;
  created_at: string;
}

export interface MusicData {
  prompt: string;
  genre: string;
  bpm: number;
  keyName: string;
  durationSec: number;
  progression: number[];
}

export interface Scene {
  id: string;
  title: string;
  visual: string;
  narration: string;
  durationSec: number;
}

export interface StoryData {
  idea: string;
  style: string;
  scenes: Scene[];
}

export type ClipKind = 'video' | 'voiceover' | 'music';

export interface TimelineClip {
  id: string;
  kind: ClipKind;
  label: string;
  startSec: number;
  durationSec: number;
  sourceId: string | null;
}

export interface EditorData {
  clips: TimelineClip[];
  totalSec: number;
}

export interface ApiKeys {
  music: string;
  llm: string;
  video: string;
}
