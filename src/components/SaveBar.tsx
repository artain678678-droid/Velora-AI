import { useState } from 'react';
import { Check, Loader2, Save } from 'lucide-react';
import { downloadJson } from '../lib/storage';

interface Props {
  title: string;
  onTitleChange: (t: string) => void;
  onSave: () => Promise<{ ok: boolean; error?: string }>;
  onDownload: () => { filename: string; payload: unknown };
  disabled?: boolean;
}

export function SaveBar({ title, onTitleChange, onSave, onDownload, disabled }: Props) {
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    const res = await onSave();
    setSaving(false);
    if (res.ok) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <input
        value={title}
        onChange={(e) => onTitleChange(e.target.value)}
        placeholder="Project name…"
        className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none"
      />
      <div className="flex gap-2">
        <button
          onClick={() => {
            const { filename, payload } = onDownload();
            downloadJson(filename, payload);
          }}
          disabled={disabled}
          className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-40"
        >
          Export
        </button>
        <button
          onClick={handleSave}
          disabled={disabled || saving || !title.trim()}
          className="flex items-center gap-2 rounded-lg bg-cyan-500 px-3 py-2 text-sm font-medium text-slate-950 transition hover:bg-cyan-400 disabled:opacity-40"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : saved ? (
            <Check className="h-4 w-4" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {saved ? 'Saved' : 'Save'}
        </button>
      </div>
    </div>
  );
}
