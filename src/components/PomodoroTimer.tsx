import React, { useEffect, useRef, useState } from 'react';
import { Flame, Pause, Play, RotateCcw } from 'lucide-react';

const POMODORO_SECONDS = 25 * 60;

interface PomodoroTimerProps {
  sessionsCompleted: number;
  onSessionComplete: () => void;
}

export const PomodoroTimer: React.FC<PomodoroTimerProps> = ({ sessionsCompleted, onSessionComplete }) => {
  const [secondsLeft, setSecondsLeft] = useState(POMODORO_SECONDS);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          window.clearInterval(intervalRef.current!);
          intervalRef.current = null;
          setRunning(false);
          onSessionComplete();
          // *************** Best-effort native notification
          try {
            if ('Notification' in window && Notification.permission === 'granted') {
              new Notification('Fuel Burn complete!', { body: 'Take a 5-minute breather.' });
            }
          } catch { /* ignore */ }
          return POMODORO_SECONDS;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
    };
  }, [running, onSessionComplete]);

  const start = () => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
    setRunning(true);
  };
  const pause = () => setRunning(false);
  const reset = () => {
    setRunning(false);
    setSecondsLeft(POMODORO_SECONDS);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const progress = 1 - secondsLeft / POMODORO_SECONDS;
  const RADIUS = 45;
  const CIRC = 2 * Math.PI * RADIUS;

  return (
    <div className="field-card rounded-2xl p-6 relative overflow-hidden">
      <div className="flex items-center gap-2 mb-4">
        <Flame
          className={`w-4 h-4 ${running ? 'text-ochre-500' : 'text-ochre-600/60'}`}
          style={running ? { animation: 'var(--animate-flicker)', transformOrigin: 'center bottom' } : undefined}
        />
        <h3 className="headline-display text-base font-extrabold text-ink-900">Fuel Burn</h3>
        <span className="ml-auto caption-stamp text-ink-400">
          <span className="text-ink-800 font-mono text-xs">{String(sessionsCompleted).padStart(2, '0')}</span> burned
        </span>
      </div>

      <div className="relative mx-auto w-44 h-44 mb-5">
        {/* *************** Radial tick marks */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" aria-hidden>
          {Array.from({ length: 24 }).map((_, i) => {
            const angle = (i / 24) * Math.PI * 2 - Math.PI / 2;
            const x1 = 50 + Math.cos(angle) * 38;
            const y1 = 50 + Math.sin(angle) * 38;
            const x2 = 50 + Math.cos(angle) * (i % 6 === 0 ? 33 : 35.5);
            const y2 = 50 + Math.sin(angle) * (i % 6 === 0 ? 33 : 35.5);
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="var(--color-ink-400)"
                strokeOpacity={i % 6 === 0 ? 0.55 : 0.25}
                strokeWidth={i % 6 === 0 ? 1 : 0.6}
              />
            );
          })}
        </svg>

        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          {/* *************** Track */}
          <circle cx="50" cy="50" r={RADIUS} fill="none" stroke="var(--color-parchment-300)" strokeWidth="3.5" />
          {/* *************** Progress arc — ochre flame */}
          <circle
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            stroke="var(--color-ochre-500)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={CIRC}
            strokeDashoffset={CIRC * (1 - progress)}
            style={{ transition: 'stroke-dashoffset 1s linear' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <div className="headline-display text-[2.6rem] font-black text-ink-900 tabular-nums leading-none">
            {mm}<span className="text-ink-400/60">:</span>{ss}
          </div>
          <div className="caption-stamp text-ochre-600 mt-2">
            25-minute focus
          </div>
        </div>
      </div>

      <div className="flex justify-center gap-2">
        {!running ? (
          <button
            onClick={start}
            className="flex-1 py-2.5 bg-ochre-600 hover:bg-ochre-700 text-parchment-100 rounded-lg font-bold flex items-center justify-center gap-1.5 transition-colors caption-stamp"
          >
            <Play className="w-3.5 h-3.5 fill-current" /> Start
          </button>
        ) : (
          <button
            onClick={pause}
            className="flex-1 py-2.5 bg-ink-800 hover:bg-ink-900 text-parchment-100 rounded-lg font-bold flex items-center justify-center gap-1.5 transition-colors caption-stamp"
          >
            <Pause className="w-3.5 h-3.5 fill-current" /> Pause
          </button>
        )}
        <button
          onClick={reset}
          className="px-3 py-2.5 bg-parchment-200/70 hover:bg-parchment-300 text-ink-800 rounded-lg font-bold flex items-center gap-1.5 transition-colors"
          aria-label="Reset"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
