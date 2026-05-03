import React from 'react';
import { Award, Compass, Flame, Trash2 } from 'lucide-react';
import type { Badge, BadgeId } from '../types';

interface ScoutSashProps {
  badges: Badge[];
}

interface BadgeMeta {
  id: BadgeId;
  name: string;
  description: string;
  icon: React.ReactNode;
  // *************** Tailwind text-color class for the inked stamp
  ink: string;
  // *************** Background tint when earned
  surface: string;
  rotate: string;
}

const ALL_BADGES: BadgeMeta[] = [
  {
    id: 'firestarter',
    name: 'Firestarter',
    description: 'Completed your first 25-minute Fuel Burn.',
    icon: <Flame className="w-6 h-6" strokeWidth={1.6} />,
    ink: 'text-ochre-700',
    surface: 'bg-ochre-100/60',
    rotate: '-rotate-[4deg]',
  },
  {
    id: 'navigator',
    name: 'Navigator',
    description: 'Conquered 5 tasks to the Summit.',
    icon: <Compass className="w-6 h-6" strokeWidth={1.6} />,
    ink: 'text-moss-700',
    surface: 'bg-moss-100/60',
    rotate: 'rotate-[5deg]',
  },
  {
    id: 'deadweight-dropper',
    name: 'Dropper',
    description: 'Dropped a low-priority distraction on Commander’s advice.',
    icon: <Trash2 className="w-6 h-6" strokeWidth={1.6} />,
    ink: 'text-rust-700',
    surface: 'bg-rust-100/60',
    rotate: '-rotate-[2deg]',
  },
];

export const ScoutSash: React.FC<ScoutSashProps> = ({ badges }) => {
  const earned = new Set(badges.map((b) => b.id));

  return (
    <div className="field-card rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-4">
        <Award className="w-4 h-4 text-ochre-600" />
        <h3 className="headline-display text-base font-extrabold text-ink-900">Scout Sash</h3>
        <span className="ml-auto caption-stamp text-ink-400">
          <span className="text-ink-800 font-mono text-xs">
            {String(badges.length).padStart(2, '0')}/{String(ALL_BADGES.length).padStart(2, '0')}
          </span>
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {ALL_BADGES.map((badge) => {
          const isEarned = earned.has(badge.id);
          return (
            <div
              key={badge.id}
              className={`group relative flex flex-col items-center text-center p-3 rounded-xl transition-all ${
                isEarned ? `border border-parchment-300 ${badge.surface}` : 'border border-dashed border-parchment-300/80'
              }`}
              title={badge.description}
            >
              {/* *************** Stamp impression */}
              <div
                className={`relative w-14 h-14 rounded-full mb-2 flex items-center justify-center transition-transform ${
                  isEarned
                    ? `${badge.ink} ${badge.rotate} group-hover:rotate-0`
                    : 'text-ink-200'
                }`}
                style={{
                  boxShadow: isEarned ? 'inset 0 0 0 2px currentColor, 0 1px 0 rgba(34,29,20,.18)' : 'none',
                  border: isEarned ? 'none' : '1.5px dashed currentColor',
                }}
              >
                {isEarned && (
                  <span
                    className="absolute inset-0 rounded-full pointer-events-none"
                    style={{ outline: '1.5px dashed currentColor', outlineOffset: '3px', opacity: 0.5 }}
                  />
                )}
                {badge.icon}
              </div>
              <div className={`caption-stamp text-[0.6rem] leading-tight ${isEarned ? 'text-ink-800' : 'text-ink-400/60'}`}>
                {badge.name}
              </div>
              {!isEarned && (
                <div className="caption-stamp text-[0.55rem] text-ink-400/50 mt-0.5">Locked</div>
              )}
            </div>
          );
        })}
      </div>

      {badges.length === ALL_BADGES.length && (
        <div className="mt-4 pt-3 border-t border-dashed border-parchment-300 caption-stamp text-moss-700 text-center">
          Sash complete — full Scout
        </div>
      )}
    </div>
  );
};

export const BADGE_META = ALL_BADGES;
