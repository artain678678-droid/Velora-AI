import { useState } from 'react';
import { Clapperboard, Film, Loader2, Play } from 'lucide-react';
import { SaveBar } from './SaveBar';
import { STORY_STYLES, generateStory } from '../lib/generate';
import type { ApiKeys, StoryData } from '../lib/types';
import type { useProjects } from '../lib/useProjects';

interface Props {
  apiKeys: ApiKeys;
  projects: ReturnType<typeof useProjects>;
}

const PLACEHOLDER_PHOTOS = [
  'https://images.pexels.com/photos/1103970/pexels-photo-1103970.jpeg?auto=compress&cs=tinysrgb&w=640',
  'https://images.pexels.com/photos/2693212/pexels-photo-2693212.jpeg?auto=compress&cs=tinysrgb&w=640',
  'https://images.pexels.com/photos/1169754/pexels-photo-1169754.jpeg?auto=compress&cs=tinysrgb&w=640',
  'https://images.pexels.com/photos/261579/pexels-photo-261579.jpeg?auto=compress&cs=tinysrgb&w=640',
  'https://images.pexels.com/photos/144453/pexels-photo-144453.jpeg?auto=compress&cs=tinysrgb&w=640',
];

export function StoryTab({ apiKeys, projects }: Props) {
  const [idea, setIdea] = useState('');
  const [style, setStyle] = useState(STORY_STYLES[0]);
  const [title, setTitle] = useState('');
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<StoryData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);

  const generate = () => {
    setError(null);
    if (!idea.trim()) {
      setError('Please enter a story idea first.');
      return;
    }
    setGenerating(true);
    setTimeout(() => {
      setResult(generateStory(idea.trim(), style));
      setGenerating(false);
    }, 1600);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
          <Clapperboard className="h-6 w-6 text-cyan-400" /> AI Story &amp; Video
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Turn one idea into a scene-by-scene script with video previews.
        </p>
      </div>

      <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-200">
            Story idea
          </label>
          <textarea
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            rows={3}
            placeholder="e.g. A lighthouse keeper discovers a message in a bottle…"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-200">
            Style
          </label>
          <select
            value={style}
            onChange={(e) => setStyle(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
          >
            {STORY_STYLES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        {!apiKeys.llm && (
          <p className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-amber-400">
            Demo mode — add a story/script API key in Settings for real generations.
          </p>
        )}
        {error && <p className="text-xs text-rose-400">{error}</p>}
        <button
          onClick={generate}
          disabled={generating}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-500 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
        >
          {generating && <Loader2 className="h-4 w-4 animate-spin" />}
          {generating ? 'Writing scenes…' : 'Generate script & scenes'}
        </button>
      </div>

      {result && (
        <div className="space-y-4">
          <div className="space-y-3">
            {result.scenes.map((scene, i) => (
              <div
                key={scene.id}
                className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60"
              >
                <div className="relative h-40 w-full overflow-hidden bg-slate-950">
                  <img
                    src={PLACEHOLDER_PHOTOS[i % PLACEHOLDER_PHOTOS.length]}
                    alt={`Scene ${i + 1}`}
                    className="h-full w-full object-cover opacity-80"
                  />
                  <button
                    onClick={() =>
                      setPlaying(playing === scene.id ? null : scene.id)
                    }
                    className="absolute inset-0 flex items-center justify-center bg-black/30 transition hover:bg-black/10"
                    aria-label="Preview scene"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-slate-950">
                      {playing === scene.id ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <Play className="h-5 w-5" />
                      )}
                    </span>
                  </button>
                  <span className="absolute bottom-2 right-2 rounded-md bg-black/70 px-2 py-0.5 text-xs text-white">
                    {scene.durationSec}s
                  </span>
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-2">
                    <Film className="h-4 w-4 text-cyan-400" />
                    <h3 className="text-sm font-semibold text-white">
                      Scene {i + 1}: {scene.title}
                    </h3>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{scene.visual}</p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {scene.narration}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <SaveBar
            title={title}
            onTitleChange={setTitle}
            onSave={() =>
              projects.saveProject({
                title: title.trim(),
                type: 'story',
                description: idea.slice(0, 140),
                data: result as unknown as Record<string, unknown>,
              })
            }
            onDownload={() => ({
              filename: `${title.trim() || 'story'}.json`,
              payload: result,
            })}
          />
        </div>
      )}
    </div>
  );
}
