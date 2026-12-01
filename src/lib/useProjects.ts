import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase';
import type { ProjectRow } from './types';

export function useProjects() {
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });
    if (err) {
      setError(err.message);
    } else {
      setProjects((data ?? []) as ProjectRow[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const saveProject = useCallback(
    async (input: {
      title: string;
      type: ProjectRow['type'];
      description?: string;
      data: Record<string, unknown>;
    }): Promise<{ ok: boolean; error?: string }> => {
      const { error: err } = await supabase.from('projects').insert(input);
      if (err) return { ok: false, error: err.message };
      await refresh();
      return { ok: true };
    },
    [refresh]
  );

  const deleteProject = useCallback(
    async (id: string) => {
      const { error: err } = await supabase
        .from('projects')
        .delete()
        .eq('id', id);
      if (err) {
        setError(err.message);
        return;
      }
      await refresh();
    },
    [refresh]
  );

  return { projects, loading, error, refresh, saveProject, deleteProject };
}
