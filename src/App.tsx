import { useState } from 'react';
import { Clapperboard, Film, Layers, Music, Settings, Sparkles } from 'lucide-react';
import { MusicTab } from './components/MusicTab';
import { StoryTab } from './components/StoryTab';
import { EditorTab } from './components/EditorTab';
import { ProjectsTab } from './components/ProjectsTab';
import { SettingsModal } from './components/SettingsModal';
import { loadApiKeys } from './lib/storage';
import { useProjects } from './lib/useProjects';
import type { ApiKeys } from './lib/types';

type TabId = 'music' | 'story' | 'editor' | 'projects';

const TABS: { id: TabId; label: string; icon: typeof Music }[] = [
  { id: 'music', label: 'AI Music', icon: Music },
  { id: 'story', label: 'AI Story & Video', icon: Clapperboard },
  { id: 'editor', label: 'Auto Editor', icon: Layers },
  { id: 'projects', label: 'My Projects', icon: Film },
];

export default function App() {
  const [tab, setTab] = useState<TabId>('music');
  const [keys, setKeys] = useState<ApiKeys>(loadApiKeys);
  const [showSettings, setShowSettings] = useState(false);
  const projects = useProjects();

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 flex w-16 flex-col border-r border-slate-800 bg-slate-900/80 backdrop-blur md:w-60">
        <div className="flex items-center gap-2 px-3 py-5 md:px-5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-400 text-slate-950">
            <Sparkles className="h-5 w-5" />
          </span>
          <span className="hidden font-bold tracking-tight text-white md:block">
            AI Studio
          </span>
        </div>

        <nav className="mt-4 flex-1 space-y-1 px-2 md:px-3">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                tab === id
                  ? 'bg-cyan-500/10 font-medium text-cyan-300'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className="hidden md:block">{label}</span>
            </button>
          ))}
        </nav>

        <div className="border-t border-slate-800 p-2 md:p-3">
          <button
            onClick={() => setShowSettings(true)}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
          >
            <Settings className="h-5 w-5 shrink-0" />
            <span className="hidden md:block">Settings</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto py-8 pl-24 pr-4 md:pl-72 md:pr-10">
        {tab === 'music' && <MusicTab apiKeys={keys} projects={projects} />}
        {tab === 'story' && <StoryTab apiKeys={keys} projects={projects} />}
        {tab === 'editor' && <EditorTab apiKeys={keys} projects={projects} />}
        {tab === 'projects' && (
          <ProjectsTab
            projects={projects.projects}
            loading={projects.loading}
            error={projects.error}
            onRefresh={projects.refresh}
            onDelete={projects.deleteProject}
          />
        )}
      </main>

      {showSettings && (
        <SettingsModal
          keys={keys}
          onSave={setKeys}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}
