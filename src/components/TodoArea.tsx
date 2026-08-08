import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { CheckCircle2, Clock, Calendar, Repeat, Trash2, AlertCircle, Plus } from 'lucide-react';
import type { TodoItem } from '../types';
import { formatDuration } from '../utils/exporter';
import { format, parseISO, differenceInSeconds } from 'date-fns';

interface TodoAreaProps {
  todos: TodoItem[];
  onCompleteTodo: (todoId: string) => void;
  onDeleteTodo: (todoId: string) => void;
  onOpenAddModal: () => void;
}

export const TodoArea: React.FC<TodoAreaProps> = ({
  todos,
  onCompleteTodo,
  onDeleteTodo,
  onOpenAddModal
}) => {
  const activeTodos = todos.filter(t => t.status === 'active');
  const [now, setNow] = useState<Date>(new Date());

  // Real-time ticker for active task durations
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleComplete = (todo: TodoItem) => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
    onCompleteTodo(todo.id);
  };

  return (
    <div className="animate-slide-up">
      {/* Header Banner */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '20px',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>Scheduled ToDo Area</span>
            <span style={{
              fontSize: '0.8rem',
              padding: '2px 10px',
              borderRadius: '20px',
              background: activeTodos.length > 0 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.08)',
              color: activeTodos.length > 0 ? '#10b981' : 'var(--text-secondary)',
              border: `1px solid ${activeTodos.length > 0 ? 'rgba(16, 185, 129, 0.4)' : 'var(--border-glass)'}`
            }}>
              {activeTodos.length} Due Now
            </span>
          </h2>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Tasks only appear here when their scheduled time arrives and stay until marked Done.
          </p>
        </div>

        <button className="btn btn-primary" onClick={onOpenAddModal}>
          <Plus size={18} />
          <span>New Scheduled Task</span>
        </button>
      </div>

      {/* Empty State */}
      {activeTodos.length === 0 ? (
        <div className="glass-panel" style={{
          borderRadius: 'var(--radius-lg)',
          padding: '48px 24px',
          textAlign: 'center',
          borderStyle: 'dashed'
        }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: 'rgba(99, 102, 241, 0.1)',
            border: '1px solid rgba(99, 102, 241, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px auto'
          }}>
            <Clock size={32} color="var(--accent-primary)" />
          </div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '8px' }}>
            All Clear! No Active Due Tasks
          </h3>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '420px', margin: '0 auto 20px auto', fontSize: '0.9rem' }}>
            You have no pending tasks right now. Once a scheduled one-time or repeating todo reaches its scheduled time, it will automatically alert you and pop up here.
          </p>
          <button className="btn btn-secondary" onClick={onOpenAddModal}>
            <Plus size={18} />
            <span>Schedule a Task</span>
          </button>
        </div>
      ) : (
        /* Active Tasks Grid */
        <div style={{ display: 'grid', gap: '16px' }}>
          {activeTodos.map(todo => {
            const startTime = todo.activeStartTime ? parseISO(todo.activeStartTime) : new Date();
            const elapsedSeconds = Math.max(0, differenceInSeconds(now, startTime));

            return (
              <div
                key={todo.id}
                className="glass-panel pulse-active"
                style={{
                  borderRadius: 'var(--radius-lg)',
                  padding: '20px',
                  borderLeft: '4px solid var(--accent-primary)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: '16px',
                  flexWrap: 'wrap'
                }}
              >
                <div style={{ flex: 1, minWidth: '240px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <span style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: '6px',
                      background: todo.scheduleType === 'repeating' ? 'rgba(139, 92, 246, 0.2)' : 'rgba(6, 182, 212, 0.2)',
                      color: todo.scheduleType === 'repeating' ? '#c084fc' : '#38bdf8',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      {todo.scheduleType === 'repeating' ? <Repeat size={12} /> : <Calendar size={12} />}
                      {todo.scheduleType === 'repeating' ? `Repeating (${todo.recurrence?.frequency})` : 'One-Time'}
                    </span>

                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={12} />
                      Triggered {format(startTime, 'HH:mm')}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: '4px 0 6px 0', color: '#fff' }}>
                    {todo.title}
                  </h3>

                  {todo.description && (
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '12px' }}>
                      {todo.description}
                    </p>
                  )}

                  {/* Active Elapsed Time Counter */}
                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '0.85rem',
                    color: 'var(--accent-warning)',
                    background: 'rgba(245, 158, 11, 0.1)',
                    padding: '4px 10px',
                    borderRadius: '8px',
                    fontWeight: 600
                  }}>
                    <AlertCircle size={14} />
                    <span>Pending for {formatDuration(elapsedSeconds)}</span>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <button
                    className="btn btn-danger btn-icon"
                    onClick={() => onDeleteTodo(todo.id)}
                    title="Delete Task"
                  >
                    <Trash2 size={18} />
                  </button>

                  <button
                    className="btn btn-success"
                    onClick={() => handleComplete(todo)}
                    style={{ padding: '12px 20px', fontSize: '1rem' }}
                  >
                    <CheckCircle2 size={20} />
                    <span>Done</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
