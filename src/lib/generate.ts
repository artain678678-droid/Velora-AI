import type { EditorData, MusicData, Scene, StoryData } from './types';

const GENRES: Record<string, { bpm: number; keyName: string }> = {
  'Lo-fi Chill': { bpm: 78, keyName: 'A minor' },
  'Cinematic Epic': { bpm: 92, keyName: 'D minor' },
  'Synthwave': { bpm: 110, keyName: 'F# minor' },
  'Pop': { bpm: 118, keyName: 'C major' },
  'EDM': { bpm: 128, keyName: 'G minor' },
  'Ambient': { bpm: 64, keyName: 'E major' },
  'Hip-Hop': { bpm: 90, keyName: 'B minor' },
  'Jazz': { bpm: 132, keyName: 'F major' },
};

export const GENRE_NAMES = Object.keys(GENRES);

const SCALES: Record<string, number[]> = {
  minor: [220, 246.94, 261.63, 293.66, 329.63, 349.23, 392, 440],
  major: [261.63, 293.66, 329.63, 349.23, 392, 440, 493.88, 523.25],
};

const PROGRESSIONS: number[][] = [
  [0, 5, 3, 4],
  [0, 3, 4, 4],
  [5, 3, 0, 4],
  [0, 4, 5, 3],
];

export function generateMusic(prompt: string, genre: string): MusicData {
  const g = GENRES[genre] ?? GENRES['Lo-fi Chill'];
  const scale = g.keyName.includes('major') ? SCALES.major : SCALES.minor;
  const progression =
    PROGRESSIONS[Math.floor(Math.random() * PROGRESSIONS.length)].map(
      (i) => scale[i]
    );
  const bars = 4 + Math.floor(Math.random() * 3);
  return {
    prompt,
    genre,
    bpm: g.bpm,
    keyName: g.keyName,
    durationSec: Math.round(bars * (4 * 60) / g.bpm),
    progression,
  };
}
export function buildMelody(progression: number[], bpm: number): number[] {
  const notes: number[] = [];
  progression.forEach((root) => {
    notes.push(root, root * 1.25, root * 1.5);
  });
  void bpm;
  return notes;
}

const VISUALS = [
  'Wide establishing shot, golden hour light',
  'Slow dolly-in on the protagonist, shallow depth of field',
  'Aerial drone shot sweeping over the landscape',
  'Close-up montage, hands and small details',
  'Night city street, neon reflections in the rain',
  'Silhouette against a large window, soft haze',
];

export const STORY_STYLES = [
  'Cinematic Trailer',
  'Documentary',
  'Sci-Fi Short',
  'Comedy Skit',
  'Product Ad',
  'Travel Vlog',
];

export function generateStory(idea: string, style: string): StoryData {
  const beats = ['Hook', 'Setup', 'Turning Point', 'Climax', 'Resolution'];
  const scenes: Scene[] = beats.map((beat, i) => ({
    id: `scene-${i + 1}`,
    title: `${beat}`,
    visual: VISUALS[(i * 2 + idea.length) % VISUALS.length],
    narration: `${beat}: ${idea.trim() || 'Untitled idea'}${
      i === 0 ? ' opens the story.' : i === beats.length - 1 ? ' brings it home.' : ' pushes the tension.'
    }`,
    durationSec: 6 + ((i * 3) % 7),
  }));
  return { idea, style, scenes };
}

export function estimateEditorTotal(data: EditorData): number {
  return data.clips.reduce((max, c) => Math.max(max, c.startSec + c.durationSec), 0);
}
