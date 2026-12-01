import { useMemo, useState } from 'react';
import { Layers, Mic, Music2, Play, Plus, Trash2, Video } from 'lucide-react';
import { SaveBar } from './SaveBar';
import { estimateEditorTotal } from '../lib/generate';
import type { ApiKeys, ClipKind, EditorData, TimelineClip } from '../lib/types';
import type { useProjects } from '../lib/useProjects';

interface Props {
  apiKeys: ApiKeys;
  projects: ReturnType<typeof useProjects>;
}

const KIND_META: Record<
  ClipKind,
  { label: string; color: string; icon: typeof Video }
> = {
  video: { label: 'Video clip', color: 'bg-cyan-500/80', icon: Video },
  voiceover: { label: 'Voiceover', color: 'bg-amber-500/80', icon: Mic },
  music: { label: 'Music', color: 'bg-emerald-500/80', icon: Music2 },
};

export function EditorTab({ apiKeys, projects }: Props) {
  const [clips, setClips] = useState<TimelineClip[]>([]);
  const [title, setTitle] = useState('');
  const [error, setError] = useState<string | null>(null);

  const totalSec = useMemo(
    () => Math.max(30, estimateEditorTotal({ clips, totalSec: 0 })),
    [clips]
  );

  const addClip = (kind: ClipKind) => {
    const meta = KIND_META[kind];
    const sameKind = clips.filter((c) => c.kind === kind);
    const last = sameKind[sameKind.length - 1];
    const startSec = last ? last.startSec + last.durationSec : 0;
    setClips([
      ...clips,
      {
        id: `${kind}-${Date.now()}`,
        kind,
        label: `${meta.label} ${sameKind.length + 1}`,
        startSec,
        durationSec: kind === 'music' ? 15 : 6,
        sourceId: null,
      },
    ]);
  };

  const removeClip = (id: string) =>
    setClips(clips.filter((c) => c.id !== id));

  const moveClip = (id: string, dir: -1 | 1) => {
    const idx = clips.findIndex((c) => c.id === id);
    const next = idx + dir;
    if (next < 0 || next >= clips.length) return;
    const copy = [...clips];
    [copy[idx], copy[next]] = [copy[next], copy[idx]];
    setClips(copy);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
          <Layers className="h-6 w-6 text-cyan-400" /> Auto Editor
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Stack video clips, voiceover, and music on the timeline, then save the
          sequence.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(Object.keys(KIND_META) as ClipKind[]).map((kind) => {
          const Icon = KIND_META[kind].icon;
          return (
            <button
              key={kind}
              onClick={() => addClip(kind)}
              className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200 transition hover:border-cyan-500 hover:text-white"
            >
              <Plus className="h-4 w-4" />
              <Icon className="h-4 w-4 text-cyan-400" />
              {KIND_META[kind].label}
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
          <span>Timeline</span>
          <span>{totalSec}s total</span>
        </div>

        {clips.length === 0 ? (
          <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-slate-700 text-sm text-slate-500">
            Add clips above to build your sequence
          </div>
        ) : (
          <div className="space-y-2">
            {clips.map((clip) => {
              const meta = KIND_META[clip.kind];
              const Icon = meta.icon;
              return (
                <div
                  key={clip.id}
                  className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950 p-2"
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${meta.color} text-slate-950`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-white">{clip.label}</p>
                    <div className="mt-1 h-1.5 w-full rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-cyan-400"
                        style={{
                          marginLeft: `${(clip.startSec / totalSec) * 100}%`,
                          width: `${(clip.durationSec / totalSec) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                  <span className="shrink-0 text-xs text-slate-500">
                    {clip.startSec}s → {clip.startSec + clip.durationSec}s
                  </span>
                  <div className="flex shrink-0 gap-1">
                    <button
                      onClick={() => moveClip(clip.id, -1)}
                      className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                      aria-label="Move earlier"
                    >
                      <Play className="h-3.5 w-3.5 rotate-180" />
                    </button>
                    <button
                      onClick={() => moveClip(clip.id, 1)}
                      className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                      aria-label="Move later"
                    >
                      <Play className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => removeClip(clip.id)}
                      className="rounded p-1 text-slate-400 hover:bg-rose-500/20 hover:text-rose-400"
                      aria-label="Remove clip"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {!apiKeys.video && (
        <p className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-amber-400">
          Demo mode — add a video API key in Settings to render real clips.
        </p>
      )}
      {error && <p className="text-xs text-rose-400">{error}</p>}

      <SaveBar
        title={title}
        onTitleChange={setTitle}
        onSave={() =>
          projects.saveProject({
            title: title.trim(),
            type: 'video',
            description: `${clips.length} clips · ${totalSec}s sequence`,
            data: { clips, totalSec } as unknown as Record<string, unknown>,
          })
        }
        onDownload={() => ({
          filename: `${title.trim() || 'sequence'}.json`,
          payload: { clips, totalSec },
        })}
        disabled={clips.length === 0}
      />
    </div>
  );
}
