import { useEffect, useMemo, useState } from 'react';
import { Settings, AlertTriangle, Compass, Feather } from 'lucide-react';
import { DecisionEngine } from './components/DecisionEngine';
import { KanbanBoard } from './components/KanbanBoard';
import { PomodoroTimer } from './components/PomodoroTimer';
import { ScoutSash } from './components/ScoutSash';
import { SettingsPanel } from './components/SettingsPanel';
import type { Badge, BadgeId, ColumnId, Task } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import { isConfigured } from './services/aiService';

const BADGE_DEFS: Record<BadgeId, { name: string; description: string }> = {
  'firestarter':       { name: 'The Firestarter',       description: 'Completed your first 25-minute Fuel Burn.' },
  'navigator':         { name: 'The Navigator',         description: 'Conquered 5 tasks to the Summit.' },
  'deadweight-dropper': { name: 'Deadweight Dropper',   description: 'Dropped a low-priority distraction.' },
};

const uid = (): string => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
};

function App() {
  const [tasks, setTasks] = useLocalStorage<Task[]>('sidt:tasks', []);
  const [badges, setBadges] = useLocalStorage<Badge[]>('sidt:badges', []);
  const [pomodoroSessions, setPomodoroSessions] = useLocalStorage<number>('sidt:pomodoro-sessions', 0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [configuredTick, setConfiguredTick] = useState(0);

  const configured = useMemo(() => isConfigured(), [configuredTick]);

  const earnedIds = useMemo(() => new Set(badges.map((b) => b.id)), [badges]);

  const awardBadge = (id: BadgeId) => {
    if (earnedIds.has(id)) return;
    const def = BADGE_DEFS[id];
    setBadges((prev) => prev.some((b) => b.id === id) ? prev : [...prev, { id, ...def, earnedAt: Date.now() }]);
  };

  const handleTasksGenerated = (titles: string[], sourceQuery: string) => {
    const now = Date.now();
    const newTasks: Task[] = titles.map((title, idx) => ({
      id: uid(),
      title,
      column: 'trailhead',
      createdAt: now + idx,
      sourceQuery,
    }));
    setTasks((prev) => [...prev, ...newTasks]);
    // *************** Smooth scroll the user down to the field map after committing
    setTimeout(() => {
      document.getElementById('field-map')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const handleMove = (taskId: string, to: ColumnId) => {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, column: to } : t)));
  };

  const handleDelete = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  // *************** Navigator badge: 5+ tasks at the Summit
  useEffect(() => {
    const summitCount = tasks.filter((t) => t.column === 'summit').length;
    if (summitCount >= 5) awardBadge('navigator');
  }, [tasks]);

  const handleSessionComplete = () => {
    setPomodoroSessions((n) => n + 1);
    awardBadge('firestarter');
  };

  const handleDropConfirmed = () => {
    awardBadge('deadweight-dropper');
  };

  const summitCount = tasks.filter((t) => t.column === 'summit').length;

  return (
    <div className="relative min-h-screen text-ink-800">
      {/* *************** Topographic backdrop — drifts very slowly */}
      <TopoBackdrop />

      {/* *************** Top bar */}
      <header className="relative z-40 sticky top-0 backdrop-blur-md bg-parchment-50/85 border-b border-parchment-300/70">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-ink-900 text-parchment-100 ring-2 ring-offset-2 ring-offset-parchment-50 ring-ink-900/20"
              aria-hidden
            >
              <Compass className="w-5 h-5" strokeWidth={1.6} />
            </span>
            <div className="leading-tight">
              <div className="headline-display text-[1.35rem] font-extrabold text-ink-900">
                Should I Do This<span className="text-ochre-500">?</span>
              </div>
              <div className="caption-stamp text-ink-400 -mt-0.5 hidden sm:block">
                The Scout's Field Guide · Vol. I
              </div>
            </div>
          </div>
          <button
            onClick={() => setSettingsOpen(true)}
            className="caption-stamp px-3 py-2 text-ink-600 hover:text-ink-900 hover:bg-parchment-200/60 rounded-md flex items-center gap-2 transition-colors"
          >
            <Settings className="w-3.5 h-3.5" />
            AI Setup
          </button>
        </div>
      </header>

      {!configured && (
        <div className="relative z-30 bg-ochre-100/70 border-b border-ochre-300/60 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-6 py-2.5 flex items-center gap-2 text-sm">
            <AlertTriangle className="w-4 h-4 text-ochre-700 flex-shrink-0" />
            <span className="text-ochre-700">
              Operating in <strong className="font-bold">Demo Mode</strong> — the Commander is mocking responses. Wire up Gemini in{' '}
              <button
                onClick={() => setSettingsOpen(true)}
                className="underline decoration-2 decoration-dotted underline-offset-4 font-bold hover:text-ink-900"
              >
                AI Setup
              </button>
              .
            </span>
          </div>
        </div>
      )}

      <main className="relative z-10 max-w-7xl mx-auto px-6 py-10">
        {/* *************** Hero rubric — sits above the engine */}
        <div className="mb-8 max-w-3xl mx-auto text-center" style={{ animation: 'var(--animate-rise)' }}>
          <div className="caption-stamp text-ochre-600 mb-3 inline-flex items-center gap-2">
            <span className="inline-block h-px w-8 bg-ochre-500/60" />
            Field Entry · {new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}
            <span className="inline-block h-px w-8 bg-ochre-500/60" />
          </div>
          <h1 className="headline-display text-5xl sm:text-6xl font-black text-ink-900">
            Clear the <em className="text-ochre-600 italic font-semibold">decision fog</em>.
          </h1>
          <p className="mt-4 text-ink-600 text-lg max-w-xl mx-auto leading-snug">
            Ask the Mission Commander a hard <em>"Should I…?"</em> question. Get a cold verdict, a reason, and a tactical roadmap to the summit.
          </p>
        </div>

        <div style={{ animation: 'var(--animate-rise)', animationDelay: '120ms' }}>
          <DecisionEngine onTasksGenerated={handleTasksGenerated} onDropConfirmed={handleDropConfirmed} />
        </div>

        <div id="field-map" className="mt-16 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">
          <div>
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <div className="caption-stamp text-ochre-600 mb-1.5 inline-flex items-center gap-1.5">
                  <Feather className="w-3 h-3" />
                  Section II
                </div>
                <h2 className="headline-display text-3xl sm:text-4xl font-black text-ink-900">The Field Map</h2>
              </div>
              <div className="caption-stamp text-ink-400 text-right pb-1.5">
                <span className="text-ink-800 text-sm font-mono">{tasks.length}</span> tasks logged
                <br />
                <span className="text-moss-600 text-sm font-mono">{summitCount}</span> at the summit
              </div>
            </div>
            <div className="rule-dashed mb-5" />
            <KanbanBoard tasks={tasks} onMove={handleMove} onDelete={handleDelete} />
          </div>

          <aside className="space-y-5">
            <PomodoroTimer sessionsCompleted={pomodoroSessions} onSessionComplete={handleSessionComplete} />
            <ScoutSash badges={badges} />
          </aside>
        </div>

        <footer className="mt-20 pb-10">
          <div className="rule-dashed mb-6" />
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 caption-stamp text-ink-400">
            <span className="flex items-center gap-2">
              <Compass className="w-3 h-3" /> Antigravity framework
            </span>
            <span className="italic font-display normal-case tracking-normal text-sm text-ink-600">
              Stay weightless, Scout.
            </span>
            <span>Logged · {new Date().getFullYear()}</span>
          </div>
        </footer>
      </main>

      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onSaved={() => setConfiguredTick((n) => n + 1)}
      />
    </div>
  );
}

// *************** Topographic SVG backdrop — sits behind everything, drifts very slowly
const TopoBackdrop = () => (
  <div
    className="pointer-events-none fixed inset-0 -z-0 overflow-hidden opacity-[0.55]"
    aria-hidden
  >
    <svg
      className="absolute -top-24 -left-24 w-[720px] h-[720px] text-moss-500/20"
      style={{ animation: 'var(--animate-drift)' }}
      viewBox="0 0 600 600"
      fill="none"
    >
      {Array.from({ length: 14 }).map((_, i) => (
        <circle
          key={i}
          cx="300"
          cy="300"
          r={40 + i * 18}
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray={i % 3 === 0 ? '' : '2 6'}
        />
      ))}
    </svg>
    <svg
      className="absolute -bottom-32 -right-32 w-[820px] h-[820px] text-ochre-500/20"
      style={{ animation: 'var(--animate-drift)', animationDelay: '-8s' }}
      viewBox="0 0 600 600"
      fill="none"
    >
      {Array.from({ length: 16 }).map((_, i) => (
        <circle
          key={i}
          cx="300"
          cy="300"
          r={30 + i * 16}
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray={i % 4 === 0 ? '' : '3 7'}
        />
      ))}
    </svg>
  </div>
);

export default App;
