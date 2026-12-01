import type { ApiKeys } from './types';

export function loadApiKeys(): ApiKeys {
  try {
    const raw = localStorage.getItem('studio-api-keys');
    if (raw) return JSON.parse(raw) as ApiKeys;
  } catch {
    // ignore corrupted storage
  }
  return { music: '', llm: '', video: '' };
}

export function saveApiKeys(keys: ApiKeys) {
  localStorage.setItem('studio-api-keys', JSON.stringify(keys));
}

export function downloadJson(filename: string, payload: unknown) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
