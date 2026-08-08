import React, { useState, useEffect } from 'react';
import { Play, Square, Timer, MessageSquare, Check, Sparkles } from 'lucide-react';
import type { WYDLog, MoodRating } from '../types';
import { MOOD_DEFINITIONS } from '../types';
import { formatDuration } from '../utils/exporter';
import { format, parseISO, differenceInSeconds } from 'date-fns';

interface WydLoggerProps {
  activeWyd: WYDLog | null;
  onStartWyd: (title: string) => void;
  onEndWyd: (log: WYDLog, mood: MoodRating, comment: string) => void;
}

export const WydLogger: React.FC<WydLoggerProps> = ({
  activeWyd,
  onStartWyd,
  onEndWyd
}) => {
  const [newTitle, setNewTitle] = useState('');
  const [now, setNow] = useState<Date>(new Date());
  
  // Reflection modal states
  const [isEndingModalOpen, setIsEndingModalOpen] = useState(false);
  const [selectedMood, setSelectedMood] = useState<MoodRating>(4);
  const [comment, setComment] = useState('');

  // Ticker timer
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleStartSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onStartWyd(newTitle.trim());
    setNewTitle('');
  };

  const openEndModal = () => {
    setIsEndingModalOpen(true);
  };

  const handleSaveEnding = () => {
    if (!activeWyd) return;
    onEndWyd(activeWyd, selectedMood, comment);
    setIsEndingModalOpen(false);
    setComment('');
    setSelectedMood(4);
  };

  const activeElapsedSecs = activeWyd
    ? differenceInSeconds(now, parseISO(activeWyd.startTime))
    : 0;

  return (
    <div className="animate-slide-up">
      {/* Header Banner */}
      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Timer color="var(--accent-secondary)" />
          <span>"What You Doing" (WYD) Logger</span>
        </h2>
        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
          Track your real-time activities block-by-block. Reflect on productivity and mood when ending each activity.
        </p>
      </div>

      {/* Active Activity Card OR Start Form */}
      {activeWyd ? (
        <div className="glass-panel pulse-active" style={{
          borderRadius: 'var(--radius-xl)',
          padding: '28px',
          borderLeft: '4px solid var(--accent-secondary)',
          background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.08) 0%, rgba(18, 25, 41, 0.9) 100%)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-secondary)', background: 'rgba(236, 72, 153, 0.15)', padding: '4px 10px', borderRadius: '12px', marginBottom: '8px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ec4899', display: 'inline-block' }} />
                CURRENTLY DOING
              </div>
              <h3 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '4px 0 6px 0', color: '#fff' }}>
                {activeWyd.title}
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                Started at {format(parseISO(activeWyd.startTime), 'HH:mm:ss')}
              </p>
            </div>

            {/* Live Timer Counter Display */}
            <div style={{ textAlign: 'right' }}>
              <div className="mono" style={{ fontSize: '2.4rem', fontWeight: 800, color: 'var(--accent-secondary)', letterSpacing: '-0.03em' }}>
                {formatDuration(activeElapsedSecs)}
              </div>
              <button
                className="btn btn-danger"
                onClick={openEndModal}
                style={{ marginTop: '8px', padding: '12px 24px', fontSize: '1rem', width: '100%' }}
              >
                <Square size={18} />
                <span>End / Switch Activity</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Launcher Card */
        <div className="glass-panel" style={{ borderRadius: 'var(--radius-xl)', padding: '28px' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles color="var(--accent-primary)" size={20} />
            <span>Start a New Activity Session</span>
          </h3>

          <form onSubmit={handleStartSubmit} style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <input
              type="text"
              className="input"
              style={{ flex: 1, minWidth: '240px', fontSize: '1.05rem', padding: '14px 18px' }}
              placeholder="What are you doing right now? (e.g. Deep Work: Refactoring Code)..."
              value={newTitle}
              onChange={e => setNewTitle(e.target.value)}
              required
            />
            <button className="btn btn-primary" type="submit" style={{ padding: '14px 28px', fontSize: '1.05rem' }}>
              <Play size={20} />
              <span>Log WYD</span>
            </button>
          </form>
        </div>
      )}

      {/* Reflection Ending Modal */}
      {isEndingModalOpen && activeWyd && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.8)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 110,
          padding: '16px'
        }}>
          <div className="glass-panel animate-slide-up" style={{
            width: '100%',
            maxWidth: '540px',
            borderRadius: 'var(--radius-xl)',
            padding: '28px'
          }}>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0 0 6px 0' }}>
              Activity Completed! 🎉
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '20px' }}>
              Reflect on <strong style={{ color: '#fff' }}>"{activeWyd.title}"</strong> ({formatDuration(activeElapsedSecs)}) before saving.
            </p>

            {/* Emoji Mood Picker */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>
                How do you feel / How productive were you?
              </label>

              <div className="emoji-grid">
                {([1, 2, 3, 4, 5] as MoodRating[]).map(r => {
                  const m = MOOD_DEFINITIONS[r];
                  const isSel = selectedMood === r;
                  return (
                    <div
                      key={r}
                      className={`emoji-card ${isSel ? 'selected' : ''}`}
                      style={{ '--selected-color': m.color } as React.CSSProperties}
                      onClick={() => setSelectedMood(r)}
                    >
                      <span className="emoji">{m.emoji}</span>
                      <span className="rating-label">{m.rating}/5</span>
                    </div>
                  );
                })}
              </div>

              {/* Selected Mood Description Badge */}
              <div style={{
                background: 'rgba(255, 255, 255, 0.04)',
                border: `1px solid ${MOOD_DEFINITIONS[selectedMood].color}`,
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <span style={{ fontSize: '1.4rem' }}>{MOOD_DEFINITIONS[selectedMood].emoji}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: MOOD_DEFINITIONS[selectedMood].color }}>
                    {MOOD_DEFINITIONS[selectedMood].label}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {MOOD_DEFINITIONS[selectedMood].description}
                  </div>
                </div>
              </div>
            </div>

            {/* Reflection Comment Box */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                <MessageSquare size={16} />
                <span>Reflection / Comment for LLM Analysis (Optional)</span>
              </label>
              <textarea
                className="textarea"
                rows={3}
                placeholder="What went wrong? What should you avoid next time? Or any key breakthroughs..."
                value={comment}
                onChange={e => setComment(e.target.value)}
              />
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                className="btn btn-secondary"
                onClick={() => setIsEndingModalOpen(false)}
                style={{ flex: 1 }}
              >
                Cancel
              </button>
              <button
                className="btn btn-success"
                onClick={handleSaveEnding}
                style={{ flex: 2 }}
              >
                <Check size={18} />
                <span>Save to Log File</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
