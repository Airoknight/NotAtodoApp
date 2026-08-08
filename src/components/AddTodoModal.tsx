import React, { useState } from 'react';
import { X, Calendar, Repeat, Clock, Check } from 'lucide-react';
import type { TodoItem, ScheduleType, FrequencyType } from '../types';
import { calculateNextOccurrence } from '../utils/scheduler';
import { format } from 'date-fns';

interface AddTodoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTodo: (todo: TodoItem) => void;
}

const DAYS_OF_WEEK = [
  { label: 'Sun', value: 0 },
  { label: 'Mon', value: 1 },
  { label: 'Tue', value: 2 },
  { label: 'Wed', value: 3 },
  { label: 'Thu', value: 4 },
  { label: 'Fri', value: 5 },
  { label: 'Sat', value: 6 }
];

export const AddTodoModal: React.FC<AddTodoModalProps> = ({
  isOpen,
  onClose,
  onAddTodo
}) => {
  if (!isOpen) return null;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [scheduleType, setScheduleType] = useState<ScheduleType>('repeating');
  
  // One-time states
  const now = new Date();
  const defaultDateStr = format(now, 'yyyy-MM-dd');
  const defaultTimeStr = format(now, 'HH:mm');
  const [oneTimeDate, setOneTimeDate] = useState(defaultDateStr);
  const [oneTimeTime, setOneTimeTime] = useState(defaultTimeStr);

  // Repeating states
  const [frequency, setFrequency] = useState<FrequencyType>('daily');
  const [repeatTime, setRepeatTime] = useState(defaultTimeStr);
  const [selectedDays, setSelectedDays] = useState<number[]>([2]); // Default Tuesday
  const [intervalWeeks, setIntervalWeeks] = useState<number>(2); // Default 2 weeks

  const toggleDay = (dayVal: number) => {
    if (selectedDays.includes(dayVal)) {
      if (selectedDays.length > 1) {
        setSelectedDays(selectedDays.filter(d => d !== dayVal));
      }
    } else {
      setSelectedDays([...selectedDays, dayVal].sort());
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    let nextScheduledIso: string;

    if (scheduleType === 'one-time') {
      const combinedDate = new Date(`${oneTimeDate}T${oneTimeTime}`);
      nextScheduledIso = combinedDate.toISOString();
    } else {
      const rule = {
        frequency,
        time: repeatTime,
        daysOfWeek: frequency === 'daily' ? undefined : selectedDays,
        intervalWeeks: frequency === 'interval_weeks' ? intervalWeeks : undefined,
        anchorDate: new Date().toISOString()
      };
      const nextDate = calculateNextOccurrence(rule);
      nextScheduledIso = nextDate.toISOString();
    }

    const newTodo: TodoItem = {
      id: 'todo-' + Date.now(),
      title: title.trim(),
      description: description.trim() || undefined,
      scheduleType,
      oneTimeDateTime: scheduleType === 'one-time' ? `${oneTimeDate}T${oneTimeTime}` : undefined,
      recurrence: scheduleType === 'repeating' ? {
        frequency,
        time: repeatTime,
        daysOfWeek: selectedDays,
        intervalWeeks
      } : undefined,
      nextScheduledTime: nextScheduledIso,
      status: 'scheduled',
      createdAt: new Date().toISOString()
    };

    onAddTodo(newTodo);
    onClose();
  };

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
          maxWidth: '520px',
          borderRadius: 'var(--radius-xl)',
          padding: '24px',
          maxHeight: '90vh',
          overflowY: 'auto'
        }}
      >
        {/* Modal Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock color="var(--accent-primary)" />
            <span>Schedule New Task</span>
          </h2>
          <button className="btn btn-secondary btn-icon" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Title */}
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
              Task Title *
            </label>
            <input
              type="text"
              className="input"
              placeholder="e.g. Weekly Workout, Review PRs, Pay Rent..."
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
              autoFocus
            />
          </div>

          {/* Description */}
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
              Description (Optional)
            </label>
            <textarea
              className="textarea"
              rows={2}
              placeholder="Notes or context for this task..."
              value={description}
              onChange={e => setDescription(e.target.value)}
            />
          </div>

          {/* Schedule Type Selector */}
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>
              Schedule Type
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button
                type="button"
                className={`btn ${scheduleType === 'repeating' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setScheduleType('repeating')}
                style={{ justifyContent: 'center' }}
              >
                <Repeat size={18} />
                <span>Repeating Task</span>
              </button>

              <button
                type="button"
                className={`btn ${scheduleType === 'one-time' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setScheduleType('one-time')}
                style={{ justifyContent: 'center' }}
              >
                <Calendar size={18} />
                <span>One-Time Task</span>
              </button>
            </div>
          </div>

          {/* One-time options */}
          {scheduleType === 'one-time' ? (
            <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-glass)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                    Trigger Date
                  </label>
                  <input
                    type="date"
                    className="input"
                    value={oneTimeDate}
                    onChange={e => setOneTimeDate(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                    Trigger Time
                  </label>
                  <input
                    type="time"
                    className="input"
                    value={oneTimeTime}
                    onChange={e => setOneTimeTime(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>
          ) : (
            /* Repeating options */
            <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-glass)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                  Repeat Frequency
                </label>
                <select
                  className="select"
                  value={frequency}
                  onChange={e => setFrequency(e.target.value as FrequencyType)}
                >
                  <option value="daily">Every Day (Daily)</option>
                  <option value="weekly">Specific Days of Week (e.g. Every Tuesday)</option>
                  <option value="interval_weeks">Every N Weeks (e.g. Every 2 Weeks)</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                  Daily Trigger Time
                </label>
                <input
                  type="time"
                  className="input"
                  value={repeatTime}
                  onChange={e => setRepeatTime(e.target.value)}
                  required
                />
              </div>

              {frequency === 'weekly' && (
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                    Repeat On Days
                  </label>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {DAYS_OF_WEEK.map(d => {
                      const isSel = selectedDays.includes(d.value);
                      return (
                        <button
                          key={d.value}
                          type="button"
                          onClick={() => toggleDay(d.value)}
                          style={{
                            padding: '8px 12px',
                            borderRadius: '8px',
                            border: `1px solid ${isSel ? 'var(--accent-primary)' : 'var(--border-glass)'}`,
                            background: isSel ? 'rgba(99, 102, 241, 0.25)' : 'rgba(0, 0, 0, 0.2)',
                            color: isSel ? '#fff' : 'var(--text-secondary)',
                            fontWeight: 600,
                            fontSize: '0.85rem',
                            cursor: 'pointer'
                          }}
                        >
                          {d.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {frequency === 'interval_weeks' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                      Repeat Interval (Weeks)
                    </label>
                    <select
                      className="select"
                      value={intervalWeeks}
                      onChange={e => setIntervalWeeks(Number(e.target.value))}
                    >
                      <option value={2}>Every 2 Weeks</option>
                      <option value={3}>Every 3 Weeks</option>
                      <option value={4}>Every 4 Weeks (Monthly)</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                      Day of Week
                    </label>
                    <select
                      className="select"
                      value={selectedDays[0] ?? 2}
                      onChange={e => setSelectedDays([Number(e.target.value)])}
                    >
                      {DAYS_OF_WEEK.map(d => (
                        <option key={d.value} value={d.value}>{d.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Submit Action */}
          <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} style={{ flex: 1 }}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>
              <Check size={18} />
              <span>Save & Schedule</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
