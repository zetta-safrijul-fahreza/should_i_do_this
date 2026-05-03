import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { GripVertical, X } from 'lucide-react';
import type { Task } from '../types';

interface TaskCardProps {
  task: Task;
  onDelete?: (id: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onDelete }) => {
  const { attributes, listeners, setNodeRef, isDragging, transform } = useDraggable({ id: task.id });

  const style: React.CSSProperties = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0) rotate(${isDragging ? -1.4 : 0}deg)` : undefined,
    opacity: isDragging ? 0.55 : 1,
    zIndex: isDragging ? 50 : undefined,
    boxShadow: isDragging
      ? '0 18px 32px -16px rgba(34, 29, 20, 0.55), 0 1px 0 rgba(34, 29, 20, 0.12)'
      : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group bg-parchment-50/95 border border-parchment-300 rounded-xl p-3 pr-2 shadow-[0_1px_0_rgba(34,29,20,0.06)] hover:shadow-[0_6px_16px_-10px_rgba(34,29,20,0.45)] hover:border-parchment-400 hover:-translate-y-px transition-all relative"
    >
      <div className="flex items-start gap-2">
        <button
          {...listeners}
          {...attributes}
          className="text-ink-200 hover:text-ink-600 cursor-grab active:cursor-grabbing pt-0.5 -ml-0.5"
          aria-label="Drag task"
        >
          <GripVertical className="w-4 h-4" />
        </button>
        <div className="flex-1 text-sm font-medium text-ink-900 leading-snug pt-0.5">
          {task.title}
        </div>
        {onDelete && (
          <button
            onClick={() => onDelete(task.id)}
            className="opacity-0 group-hover:opacity-100 text-ink-200 hover:text-rust-600 transition-opacity p-0.5"
            aria-label="Delete task"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      {task.sourceQuery && (
        <div className="mt-2 pl-6 caption-stamp text-ink-400/80 truncate">
          &ldquo;{task.sourceQuery}&rdquo;
        </div>
      )}
    </div>
  );
};
