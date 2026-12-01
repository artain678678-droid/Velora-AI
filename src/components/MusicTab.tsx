import { useState } from 'react';
import { Loader2, Music } from 'lucide-react';
import { MusicPlayer } from './MusicPlayer';
import { SaveBar } from './SaveBar';
import { GENRE_NAMES, generateMusic } from '../lib/generate';
import type { ApiKeys, MusicData } from '../lib/types';
import type { useProjects } from '../lib/useProjects';

interface Props {
  apiKeys: ApiKeys;
  projects: ReturnType<typeof useProjects>;
}

export function MusicTab({ apiKeys, projects }: Props) {
  const [prompt, setPrompt] = useState('');
  const [genre, setGenre] = useState(GENRE_NAMES[0]);
  const [title, setTitle] = useState('');
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<MusicData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const generate = () => {
    setError(null);
    if (!prompt.trim()) {
      setError('Please describe the track you want first.');
      return;
    }
    setGenerating(true);
    setTimeout(() => {
      setResult(generateMusic(prompt.trim(), genre));
      setGenerating(false);
    }, 1400);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
          <Music className="h-6 w-6 text-cyan-400" /> AI Music
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Describe your track, pick a genre, and preview it instantly.
        </p>
      </div>

      <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-200">
            Lyrics or prompt
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={4}
            placeholder="e.g. Dreamy late-night chill beat with soft piano and rain textures…"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-200">
            Genre
          </label>
          <select
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
          >
            {GENRE_NAMES.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </div>
        {!apiKeys.music && (
          <p className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-amber-400">
            Demo mode — add a music API key in Settings for real generations.
          </p>
        )}
        {error && <p className="text-xs text-rose-400">{error}</p>}
        <button
          onClick={generate}
          disabled={generating}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-500 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
        >
          {generating && <Loader2 className="h-4 w-4 animate-spin" />}
          {generating ? 'Generating…' : 'Generate track'}
        </button>
      </div>

      {result && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-semibold text-white">{result.genre} track</h3>
              <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs text-cyan-300">
                {result.keyName}
              </span>
            </div>
            <MusicPlayer
              progression={result.progression}
              bpm={result.bpm}
              durationSec={result.durationSec}
            />
          </div>
          <SaveBar
            title={title}
            onTitleChange={setTitle}
            onSave={() =>
              projects.saveProject({
                title: title.trim(),
                type: 'music',
                description: prompt.slice(0, 140),
                data: result as unknown as Record<string, unknown>,
              })
            }
            onDownload={() => ({
              filename: `${title.trim() || 'track'}.json`,
              payload: result,
            })}
          />
        </div>
      )}
    </div>
  );
}
