import { useState } from 'react';
import { Eye, EyeOff, KeyRound, X } from 'lucide-react';
import type { ApiKeys } from '../lib/types';
import { saveApiKeys } from '../lib/storage';

interface Props {
  keys: ApiKeys;
  onSave: (k: ApiKeys) => void;
  onClose: () => void;
}

const FIELDS: { key: keyof ApiKeys; label: string; hint: string }[] = [
  { key: 'music', label: 'Music generation API key', hint: 'e.g. Suno / Udio key' },
  { key: 'llm', label: 'Story / script API key', hint: 'e.g. OpenAI / Anthropic key' },
  { key: 'video', label: 'Video generation API key', hint: 'e.g. Runway / Pika key' },
];

export function SettingsModal({ keys, onSave, onClose }: Props) {
  const [draft, setDraft] = useState<ApiKeys>(keys);
  const [visible, setVisible] = useState<Record<string, boolean>>({});

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-cyan-400" />
            <h2 className="text-lg font-semibold text-white">Settings</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mb-4 text-xs leading-relaxed text-slate-400">
          Keys are stored locally in your browser only. Until keys are set, the
          studio runs in demo mode with simulated generations.
        </p>

        <div className="space-y-4">
          {FIELDS.map((f) => (
            <div key={f.key}>
              <label className="mb-1 block text-sm font-medium text-slate-200">
                {f.label}
              </label>
              <div className="relative">
                <input
                  type={visible[f.key] ? 'text' : 'password'}
                  value={draft[f.key]}
                  onChange={(e) =>
                    setDraft({ ...draft, [f.key]: e.target.value })
                  }
                  placeholder={f.hint}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 pr-10 text-sm text-white placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none"
                />
                <button
                  onClick={() =>
                    setVisible({ ...visible, [f.key]: !visible[f.key] })
                  }
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {visible[f.key] ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              saveApiKeys(draft);
              onSave(draft);
              onClose();
            }}
            className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-cyan-400"
          >
            Save keys
          </button>
        </div>
      </div>
    </div>
  );
}
