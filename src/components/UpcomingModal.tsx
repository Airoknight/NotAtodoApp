import React from 'react';
import { X, Calendar, Clock, Repeat, Trash2 } from 'lucide-react';
import type { TodoItem } from '../types';
import { format, parseISO } from 'date-fns';

interface UpcomingModalProps {
  isOpen: boolean;
  onClose: () => void;
  todos: TodoItem[];
  onDeleteTodo: (todoId: string) => void;
}

export const UpcomingModal: React.FC<UpcomingModalProps> = ({
  isOpen,
  onClose,
  todos,
  onDeleteTodo
}) => {
  if (!isOpen) return null;

  const scheduledTodos = todos.filter(t => t.status === 'scheduled');
  scheduledTodos.sort((a, b) => new Date(a.nextScheduledTime).getTime() - new Date(b.nextScheduledTime).getTime());

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0, 0, 0, 0.75)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 100,
      padding: '16px'
    }}>
      <div 
        className="glass-panel animate-slide-up"
        style={{
          width: '100%',
          maxWidth: '560px',
          borderRadius: 'var(--radius-xl)',
          padding: '24px',
          maxHeight: '85vh',
          overflowY: 'auto'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calendar color="var(--accent-primary)" />
              <span>Upcoming Scheduled ToDos</span>
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '2px 0 0 0' }}>
              These tasks are set to automatically pop up in your Active ToDo list at their set time.
            </p>
          </div>

          <button className="btn btn-secondary btn-icon" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {scheduledTodos.length === 0 ? (
          <div style={{ padding: '36px 16px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <Clock size={36} color="var(--text-muted)" style={{ margin: '0 auto 12px auto' }} />
            <p style={{ margin: 0 }}>No upcoming tasks scheduled.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '12px' }}>
            {scheduledTodos.map(t => {
              const schedDate = parseISO(t.nextScheduledTime);
              return (
                <div
                  key={t.id}
                  style={{
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid var(--border-glass)',
                    borderRadius: 'var(--radius-md)',
                    padding: '14px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        padding: '2px 6px',
                        borderRadius: '4px',
                        background: t.scheduleType === 'repeating' ? 'rgba(139, 92, 246, 0.2)' : 'rgba(6, 182, 212, 0.2)',
                        color: t.scheduleType === 'repeating' ? '#c084fc' : '#38bdf8',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}>
                        {t.scheduleType === 'repeating' ? <Repeat size={10} /> : <Calendar size={10} />}
                        {t.scheduleType === 'repeating' ? `Repeating (${t.recurrence?.frequency})` : 'One-Time'}
                      </span>

                      <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                        Trigger: {format(schedDate, 'MMM d, yyyy · HH:mm')}
                      </span>
                    </div>

                    <h4 style={{ fontSize: '1rem', fontWeight: 600, margin: '2px 0 0 0', color: '#fff' }}>
                      {t.title}
                    </h4>

                    {t.description && (
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '2px 0 0 0' }}>
                        {t.description}
                      </p>
                    )}
                  </div>

                  <button
                    className="btn btn-danger btn-icon"
                    onClick={() => onDeleteTodo(t.id)}
                    title="Delete Scheduled Task"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
