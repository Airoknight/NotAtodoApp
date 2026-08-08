export type ScheduleType = 'one-time' | 'repeating';
export type FrequencyType = 'daily' | 'weekly' | 'interval_weeks';

export interface RecurrenceRule {
  frequency: FrequencyType;
  time: string; // HH:mm (24h)
  daysOfWeek?: number[]; // 0 = Sunday, 1 = Monday, ... 6 = Saturday
  intervalWeeks?: number; // e.g. 2 for every 2 weeks
  anchorDate?: string; // Starting date for interval calculation
}

export type TodoStatus = 'scheduled' | 'active' | 'completed';

export interface TodoItem {
  id: string;
  title: string;
  description?: string;
  scheduleType: ScheduleType;
  oneTimeDateTime?: string; // YYYY-MM-DDTHH:mm
  recurrence?: RecurrenceRule;
  nextScheduledTime: string; // ISO date string when task is set to trigger
  activeStartTime?: string; // ISO date string when task became active (triggered)
  completedTime?: string; // ISO date string when marked done
  status: TodoStatus;
  createdAt: string;
}

export interface TodoBackupPackage {
  version: string;
  exportedAt: string;
  todos: TodoItem[];
}

export type MoodRating = 1 | 2 | 3 | 4 | 5;

export interface MoodConfig {
  rating: MoodRating;
  emoji: string;
  label: string;
  description: string;
  color: string;
}

export interface WYDLog {
  id: string;
  title: string;
  startTime: string; // ISO String
  endTime?: string; // ISO String
  durationSeconds?: number;
  mood?: MoodRating;
  comment?: string;
  status: 'in-progress' | 'completed';
}

export type ExportFormat = 'md' | 'txt' | 'json';
export type ExportDateRange = 'this-week' | 'last-7-days' | 'last-30-days' | 'all' | 'custom';

export interface ExportFilter {
  format: ExportFormat;
  dateRange: ExportDateRange;
  customStartDate?: string;
  customEndDate?: string;
}

export const MOOD_DEFINITIONS: Record<MoodRating, MoodConfig> = {
  1: { rating: 1, emoji: '😭', label: 'Terrible / Crying', description: 'Felt wasted or deeply regretful', color: '#ef4444' },
  2: { rating: 2, emoji: '😕', label: 'Struggling / Low', description: 'Distracted or hard to focus', color: '#f97316' },
  3: { rating: 3, emoji: '😐', label: 'Neutral / Okay', description: 'Routine task, neutral mood', color: '#eab308' },
  4: { rating: 4, emoji: '😊', label: 'Productive / Good', description: 'Focused and felt good', color: '#10b981' },
  5: { rating: 5, emoji: '🌟', label: 'Proud / Ecstatic', description: 'Peak flow state or high achievement', color: '#8b5cf6' },
};
