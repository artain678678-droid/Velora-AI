import { Film, Layers, Loader2, Music, Trash2 } from 'lucide-react';
import type { ProjectRow } from '../lib/types';

interface Props {
  projects: ProjectRow[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onDelete: (id: string) => void;
}

const TYPE_META: Record<
  string,
  { label: string; icon: typeof Music; badge: string }
> = {
  music: {
    label: 'Music',
    icon: Music,
    badge: 'bg-emerald-500/15 text-emerald-300',
  },
  story: {
    label: 'Story & Video',
    icon: Film,
    badge: 'bg-cyan-500/15 text-cyan-300',
  },
  video: {
    label: 'Auto Edit',
    icon: Layers,
    badge: 'bg-amber-500/15 text-amber-300',
  },
};

export function ProjectsTab({ projects, loading, error, onRefresh, onDelete }: Props) {
  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-cyan-400" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">My Projects</h1>
          <p className="mt-1 text-sm text-slate-400">
            {projects.length} saved creation{projects.length === 1 ? '' : 's'}
          </p>
        </div>
        <button
          onClick={onRefresh}
          className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800"
        >
          Refresh
        </button>
      </div>

      {error && (
        <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
          {error}
        </p>
      )}

      {projects.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-700 text-slate-500">
          <Music className="h-8 w-8" />
          <p className="text-sm">Nothing saved yet — generate something first.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => {
            const meta = TYPE_META[p.type] ?? TYPE_META.story;
            const Icon = meta.icon;
            return (
              <div
                key={p.id}
                className="group flex flex-col rounded-2xl border border-slate-800 bg-slate-900/60 p-4 transition hover:border-slate-600"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span
                    className={`flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ${meta.badge}`}
                  >
                    <Icon className="h-3 w-3" /> {meta.label}
                  </span>
                  <button
                    onClick={() => onDelete(p.id)}
                    className="rounded p-1 text-slate-500 opacity-0 transition group-hover:opacity-100 hover:text-rose-400"
                    aria-label="Delete project"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <h3 className="truncate font-semibold text-white">{p.title}</h3>
                <p className="mt-1 line-clamp-2 flex-1 text-sm text-slate-400">
                  {p.description || 'No description'}
                </p>
                <p className="mt-3 text-xs text-slate-600">
                  {new Date(p.created_at).toLocaleDateString()}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
