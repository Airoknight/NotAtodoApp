import React, { useState } from 'react';
import { History, CheckCircle2, Clock, Trash2, MessageSquare, Flame } from 'lucide-react';
import type { TodoItem, WYDLog } from '../types';
import { MOOD_DEFINITIONS } from '../types';
import { formatDuration } from '../utils/exporter';
import { format, parseISO } from 'date-fns';

interface HistoryAnalyticsProps {
  todos: TodoItem[];
  wydLogs: WYDLog[];
  onClearHistory: () => void;
}

export const HistoryAnalytics: React.FC<HistoryAnalyticsProps> = ({
  todos,
  wydLogs,
  onClearHistory
}) => {
  const [filterType, setFilterType] = useState<'all' | 'todos' | 'wyd'>('all');

  const completedTodos = todos.filter(t => t.status === 'completed');
  const finishedWyd = wydLogs.filter(w => w.status === 'completed' && w.endTime);

  const moodSum = finishedWyd.reduce((acc, c) => acc + (c.mood || 0), 0);
  const avgMood = finishedWyd.length > 0 ? (moodSum / finishedWyd.length).toFixed(1) : 'N/A';
  const totalWydSeconds = finishedWyd.reduce((acc, c) => acc + (c.durationSeconds || 0), 0);

  return (
    <div className="animate-slide-up">
      {/* Overview Stat Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        <div className="glass-panel" style={{ padding: '18px 20px', borderRadius: 'var(--radius-lg)' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <CheckCircle2 size={16} color="var(--accent-success)" />
            <span>Completed ToDos</span>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{completedTodos.length}</div>
        </div>

        <div className="glass-panel" style={{ padding: '18px 20px', borderRadius: 'var(--radius-lg)' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Clock size={16} color="var(--accent-info)" />
            <span>Total Tracked Time</span>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{formatDuration(totalWydSeconds)}</div>
        </div>

        <div className="glass-panel" style={{ padding: '18px 20px', borderRadius: 'var(--radius-lg)' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Flame size={16} color="var(--accent-warning)" />
            <span>Average Mood Score</span>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-warning)' }}>
            {avgMood} <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/ 5</span>
          </div>
        </div>
      </div>

      {/* Control Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '16px',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            className={`btn ${filterType === 'all' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilterType('all')}
            style={{ fontSize: '0.85rem', padding: '6px 14px' }}
          >
            All Logs
          </button>
          <button
            className={`btn ${filterType === 'todos' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilterType('todos')}
            style={{ fontSize: '0.85rem', padding: '6px 14px' }}
          >
            Completed ToDos ({completedTodos.length})
          </button>
          <button
            className={`btn ${filterType === 'wyd' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilterType('wyd')}
            style={{ fontSize: '0.85rem', padding: '6px 14px' }}
          >
            WYD Entries ({finishedWyd.length})
          </button>
        </div>

        {(completedTodos.length > 0 || finishedWyd.length > 0) && (
          <button
            className="btn btn-danger"
            onClick={onClearHistory}
            style={{ fontSize: '0.85rem', padding: '6px 14px' }}
          >
            <Trash2 size={14} />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {/* Combined Activity List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {(filterType === 'all' || filterType === 'wyd') && finishedWyd.map(log => {
          const moodInfo = log.mood ? MOOD_DEFINITIONS[log.mood] : null;
          return (
            <div
              key={log.id}
              className="glass-panel"
              style={{
                borderRadius: 'var(--radius-md)',
                padding: '16px',
                borderLeft: '4px solid var(--accent-secondary)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-secondary)' }}>
                  ⏱️ WYD LOG
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {format(parseISO(log.startTime), 'MMM d, yyyy · HH:mm')} ➔ {log.endTime ? format(parseISO(log.endTime), 'HH:mm') : ''}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                <div>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '2px 0' }}>{log.title}</h4>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Duration: <strong>{formatDuration(log.durationSeconds)}</strong>
                  </div>
                </div>

                {moodInfo && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: 'rgba(255, 255, 255, 0.05)',
                    padding: '6px 12px',
                    borderRadius: '20px',
                    border: `1px solid ${moodInfo.color}`
                  }}>
                    <span style={{ fontSize: '1.2rem' }}>{moodInfo.emoji}</span>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: moodInfo.color }}>
                      {moodInfo.label}
                    </span>
                  </div>
                )}
              </div>

              {log.comment && (
                <div style={{
                  marginTop: '10px',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  background: 'rgba(0, 0, 0, 0.25)',
                  fontSize: '0.85rem',
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px'
                }}>
                  <MessageSquare size={14} style={{ marginTop: '2px', flexShrink: 0 }} />
                  <span>{log.comment}</span>
                </div>
              )}
            </div>
          );
        })}

        {(filterType === 'all' || filterType === 'todos') && completedTodos.map(todo => (
          <div
            key={todo.id}
            className="glass-panel"
            style={{
              borderRadius: 'var(--radius-md)',
              padding: '16px',
              borderLeft: '4px solid var(--accent-success)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-success)' }}>
                📋 COMPLETED TODO
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Completed {todo.completedTime ? format(parseISO(todo.completedTime), 'MMM d, yyyy · HH:mm') : ''}
              </span>
            </div>
            <h4 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '2px 0' }}>{todo.title}</h4>
            {todo.description && (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>{todo.description}</p>
            )}
          </div>
        ))}

        {completedTodos.length === 0 && finishedWyd.length === 0 && (
          <div className="glass-panel" style={{ padding: '36px', textAlign: 'center', borderRadius: 'var(--radius-lg)' }}>
            <History size={36} color="var(--text-muted)" style={{ margin: '0 auto 12px auto' }} />
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>No past history logged yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};
