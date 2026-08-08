import { 
  addDays, 
  addWeeks, 
  setHours, 
  setMinutes, 
  isBefore, 
  parseISO, 
  getDay,
  startOfDay
} from 'date-fns';
import type { TodoItem, RecurrenceRule } from '../types';

/**
 * Calculates the next trigger timestamp for a given recurrence rule starting from a reference date.
 */
export function calculateNextOccurrence(rule: RecurrenceRule, fromDate: Date = new Date()): Date {
  const [hours, minutes] = rule.time.split(':').map(Number);
  const now = fromDate;

  if (rule.frequency === 'daily') {
    let candidate = setMinutes(setHours(startOfDay(now), hours), minutes);
    if (isBefore(candidate, now) || candidate.getTime() === now.getTime()) {
      candidate = addDays(candidate, 1);
    }
    return candidate;
  }

  if (rule.frequency === 'weekly') {
    const days = rule.daysOfWeek && rule.daysOfWeek.length > 0 ? rule.daysOfWeek : [getDay(now)];
    let candidate: Date | null = null;

    // Check next 14 days to find closest matching day of week with time in future
    for (let i = 0; i < 14; i++) {
      const checkDay = addDays(now, i);
      const dayNum = getDay(checkDay);
      if (days.includes(dayNum)) {
        const timeCandidate = setMinutes(setHours(startOfDay(checkDay), hours), minutes);
        if (isBefore(now, timeCandidate)) {
          candidate = timeCandidate;
          break;
        }
      }
    }

    return candidate || addDays(setMinutes(setHours(startOfDay(now), hours), minutes), 7);
  }

  if (rule.frequency === 'interval_weeks') {
    const interval = rule.intervalWeeks || 2;
    const anchor = rule.anchorDate ? parseISO(rule.anchorDate) : now;
    const targetDay = rule.daysOfWeek && rule.daysOfWeek.length > 0 ? rule.daysOfWeek[0] : getDay(anchor);

    // Find closest future matching week interval
    for (let w = 0; w < 52; w += interval) {
      const baseWeekDate = addWeeks(anchor, w);
      // Adjust to target day of week
      const currentDayNum = getDay(baseWeekDate);
      const dayOffset = (targetDay - currentDayNum + 7) % 7;
      const targetDate = addDays(baseWeekDate, dayOffset);
      const candidate = setMinutes(setHours(startOfDay(targetDate), hours), minutes);

      if (isBefore(now, candidate)) {
        return candidate;
      }
    }

    return addWeeks(setMinutes(setHours(startOfDay(now), hours), minutes), interval);
  }

  return addDays(now, 1);
}

/**
 * Checks all todos and activates any scheduled tasks whose nextScheduledTime <= current time.
 */
export function processScheduledTodos(todos: TodoItem[]): { updatedTodos: TodoItem[]; newlyActivated: TodoItem[] } {
  const now = new Date();
  const nowISO = now.toISOString();
  const newlyActivated: TodoItem[] = [];

  const updatedTodos = todos.map(todo => {
    if (todo.status === 'scheduled') {
      const schedDate = parseISO(todo.nextScheduledTime);
      if (isBefore(schedDate, now) || schedDate.getTime() <= now.getTime()) {
        const activated: TodoItem = {
          ...todo,
          status: 'active',
          activeStartTime: nowISO
        };
        newlyActivated.push(activated);
        return activated;
      }
    }
    return todo;
  });

  return { updatedTodos, newlyActivated };
}

/**
 * Triggers sound alert using Web Audio API
 */
export function playNotificationSound() {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    // Create dual chime tones
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';

    osc1.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
    osc1.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.2); // E5
    osc1.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.4); // G5

    osc2.frequency.setValueAtTime(261.63, ctx.currentTime); // C4
    osc2.frequency.exponentialRampToValueAtTime(329.63, ctx.currentTime + 0.2);

    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(ctx.currentTime);
    osc2.start(ctx.currentTime);
    osc1.stop(ctx.currentTime + 0.8);
    osc2.stop(ctx.currentTime + 0.8);
  } catch (err) {
    console.warn('Audio playback error:', err);
  }
}

/**
 * Triggers System / Browser Notification
 */
export function sendBrowserNotification(todo: TodoItem) {
  if (!('Notification' in window)) return;

  if (Notification.permission === 'granted') {
    const notif = new Notification(`⏰ Task Due: ${todo.title}`, {
      body: todo.description || 'It\'s time to complete this task!',
      icon: '/favicon.ico',
      tag: todo.id,
      requireInteraction: true
    });

    notif.onclick = () => {
      window.focus();
      notif.close();
    };
  }
}
