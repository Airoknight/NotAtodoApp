import type { TodoItem, WYDLog } from '../types';

const STORAGE_KEYS = {
  TODOS: 'todo_wyd_app_todos_v1',
  WYD_LOGS: 'todo_wyd_app_wyd_logs_v1',
  ACTIVE_WYD: 'todo_wyd_app_active_wyd_v1',
  NOTIF_PERM_DISMISSED: 'todo_wyd_app_notif_dismissed_v1'
};

export const INITIAL_SAMPLE_TODOS: TodoItem[] = [
  {
    id: 'sample-todo-1',
    title: 'Morning Plan & Coffee ☕',
    description: 'Review top 3 priorities for the day before starting work',
    scheduleType: 'repeating',
    recurrence: {
      frequency: 'daily',
      time: '09:00'
    },
    nextScheduledTime: new Date(Date.now() - 5 * 60 * 1000).toISOString(), // 5 min ago (active now)
    activeStartTime: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    status: 'active',
    createdAt: new Date().toISOString()
  },
  {
    id: 'sample-todo-2',
    title: 'Weekly Standup & Reflection',
    description: 'Review achievements and blockages with team',
    scheduleType: 'repeating',
    recurrence: {
      frequency: 'weekly',
      daysOfWeek: [2], // Tuesday
      time: '11:00'
    },
    nextScheduledTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    status: 'scheduled',
    createdAt: new Date().toISOString()
  }
];

export const INITIAL_SAMPLE_WYD: WYDLog[] = [
  {
    id: 'sample-wyd-1',
    title: 'Architecting Web Worker & Notification Engine',
    startTime: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    endTime: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    durationSeconds: 2100,
    mood: 5,
    comment: 'Solved recurrence calculations easily! Felt super focused.',
    status: 'completed'
  }
];

export function loadTodosFromStorage(): TodoItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TODOS);
    if (!raw) return INITIAL_SAMPLE_TODOS;
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error loading todos:', err);
    return INITIAL_SAMPLE_TODOS;
  }
}

export function saveTodosToStorage(todos: TodoItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.TODOS, JSON.stringify(todos));
  } catch (err) {
    console.error('Error saving todos:', err);
  }
}

export function loadWYDLogsFromStorage(): WYDLog[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WYD_LOGS);
    if (!raw) return INITIAL_SAMPLE_WYD;
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error loading WYD logs:', err);
    return INITIAL_SAMPLE_WYD;
  }
}

export function saveWYDLogsToStorage(logs: WYDLog[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.WYD_LOGS, JSON.stringify(logs));
  } catch (err) {
    console.error('Error saving WYD logs:', err);
  }
}

export function loadActiveWYDFromStorage(): WYDLog | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ACTIVE_WYD);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (err) {
    return null;
  }
}

export function saveActiveWYDToStorage(log: WYDLog | null): void {
  try {
    if (!log) {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_WYD);
    } else {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_WYD, JSON.stringify(log));
    }
  } catch (err) {
    console.error('Error saving active WYD:', err);
  }
}
