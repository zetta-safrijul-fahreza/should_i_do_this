import React from 'react';
import { DndContext, PointerSensor, useDroppable, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { Tent, Footprints, MountainSnow } from 'lucide-react';
import type { ColumnId, Task } from '../types';
import { TaskCard } from './TaskCard';

interface KanbanBoardProps {
  tasks: Task[];
  onMove: (taskId: string, to: ColumnId) => void;
  onDelete: (taskId: string) => void;
}

interface ColumnDef {
  id: ColumnId;
  label: string;
  sub: string;
  icon: React.ReactNode;
  surface: string;
  border: string;
  accent: string;
  iconWrap: string;
  empty: string;
}

const COLUMNS: ColumnDef[] = [
  {
    id: 'trailhead',
    label: 'The Trailhead',
    sub: 'To-do',
    icon: <Tent className="w-4 h-4" strokeWidth={1.6} />,
    surface: 'bg-ochre-100/40',
    border: 'border-ochre-300/70',
    accent: 'text-ochre-700',
    iconWrap: 'bg-ochre-100 text-ochre-700 ring-ochre-300/60',
    empty: 'border-ochre-300/60 text-ochre-700/70',
  },
  {
    id: 'hike',
    label: 'On the Hike',
    sub: 'In progress',
    icon: <Footprints className="w-4 h-4" strokeWidth={1.6} />,
    surface: 'bg-sky-faded-100/40',
    border: 'border-sky-faded-300/70',
    accent: 'text-sky-faded-700',
    iconWrap: 'bg-sky-faded-100 text-sky-faded-700 ring-sky-faded-300/60',
    empty: 'border-sky-faded-300/60 text-sky-faded-700/70',
  },
  {
    id: 'summit',
    label: 'The Summit',
    sub: 'Conquered',
    icon: <MountainSnow className="w-4 h-4" strokeWidth={1.6} />,
    surface: 'bg-moss-100/40',
    border: 'border-moss-300/70',
    accent: 'text-moss-700',
    iconWrap: 'bg-moss-100 text-moss-700 ring-moss-300/60',
    empty: 'border-moss-300/60 text-moss-700/70',
  },
];

export const KanbanBoard: React.FC<KanbanBoardProps> = ({ tasks, onMove, onDelete }) => {
  // *************** Require 5px movement before drag starts so click-on-delete still works
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const handleDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over) return;
    const overId = String(over.id) as ColumnId;
    if (overId === 'trailhead' || overId === 'hike' || overId === 'summit') {
      onMove(String(active.id), overId);
    }
  };

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {COLUMNS.map((col) => (
          <Column
            key={col.id}
            col={col}
            tasks={tasks.filter((t) => t.column === col.id)}
            onDelete={onDelete}
          />
        ))}
      </div>
    </DndContext>
  );
};

interface ColumnProps {
  col: ColumnDef;
  tasks: Task[];
  onDelete: (id: string) => void;
}

const Column: React.FC<ColumnProps> = ({ col, tasks, onDelete }) => {
  const { setNodeRef, isOver } = useDroppable({ id: col.id });
  return (
    <div
      ref={setNodeRef}
      className={`rounded-2xl p-4 border transition-all min-h-[320px] field-card ${col.surface} ${
        isOver
          ? 'border-ink-800 ring-2 ring-ink-800/30 shadow-md scale-[1.005]'
          : col.border
      }`}
    >
      <div className="mb-4 flex items-center justify-between pb-3 border-b border-parchment-300/80">
        <div className="flex items-center gap-3">
          <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full ring-2 ${col.iconWrap}`}>
            {col.icon}
          </span>
          <div className="leading-tight">
            <h3 className="headline-display text-base font-extrabold text-ink-900">{col.label}</h3>
            <span className={`caption-stamp ${col.accent}`}>{col.sub}</span>
          </div>
        </div>
        <span className={`caption-stamp ${col.accent} px-2 py-0.5 rounded-full bg-parchment-50/80 border border-parchment-300`}>
          {String(tasks.length).padStart(2, '0')}
        </span>
      </div>
      <div className="space-y-3">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} onDelete={onDelete} />
        ))}
        {tasks.length === 0 && (
          <div className={`caption-stamp text-center py-12 border border-dashed rounded-xl ${col.empty}`}>
            Drop tasks here
          </div>
        )}
      </div>
    </div>
  );
};
