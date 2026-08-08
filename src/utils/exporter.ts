import { 
  format, 
  parseISO, 
  subDays, 
  startOfWeek, 
  endOfWeek, 
  isWithinInterval, 
  differenceInSeconds
} from 'date-fns';
import type { TodoItem, WYDLog, ExportFilter, TodoBackupPackage } from '../types';
import { MOOD_DEFINITIONS } from '../types';
import { calculateNextOccurrence } from './scheduler';

export function filterLogsByDateRange(
  todos: TodoItem[], 
  wydLogs: WYDLog[], 
  filter: ExportFilter
): { filteredTodos: TodoItem[]; filteredWYD: WYDLog[]; startDateStr: string; endDateStr: string } {
  const now = new Date();
  let startDate: Date;
  let endDate: Date = now;

  switch (filter.dateRange) {
    case 'this-week':
      startDate = startOfWeek(now, { weekStartsOn: 1 }); // Monday
      endDate = endOfWeek(now, { weekStartsOn: 1 });
      break;
    case 'last-7-days':
      startDate = subDays(now, 7);
      break;
    case 'last-30-days':
      startDate = subDays(now, 30);
      break;
    case 'custom':
      startDate = filter.customStartDate ? parseISO(filter.customStartDate) : subDays(now, 7);
      endDate = filter.customEndDate ? parseISO(filter.customEndDate) : now;
      break;
    case 'all':
    default:
      startDate = new Date(0);
      break;
  }

  const startDateStr = format(startDate, 'yyyy-MM-dd');
  const endDateStr = format(endDate, 'yyyy-MM-dd');

  const filteredTodos = todos.filter(t => {
    const targetDateStr = t.completedTime || t.activeStartTime || t.createdAt;
    if (!targetDateStr) return false;
    const d = parseISO(targetDateStr);
    return filter.dateRange === 'all' || isWithinInterval(d, { start: startDate, end: endDate });
  });

  const filteredWYD = wydLogs.filter(w => {
    const d = parseISO(w.startTime);
    return filter.dateRange === 'all' || isWithinInterval(d, { start: startDate, end: endDate });
  });

  return { filteredTodos, filteredWYD, startDateStr, endDateStr };
}

export function formatDuration(seconds?: number): string {
  if (!seconds || seconds <= 0) return '0m';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

export function generateMarkdownExport(
  todos: TodoItem[],
  wydLogs: WYDLog[],
  startDateStr: string,
  endDateStr: string
): string {
  const completedTodos = todos.filter(t => t.status === 'completed');
  const finishedWYD = wydLogs.filter(w => w.status === 'completed' && w.endTime);

  const moodSum = finishedWYD.reduce((acc, curr) => acc + (curr.mood || 0), 0);
  const avgMood = finishedWYD.length > 0 ? (moodSum / finishedWYD.length).toFixed(1) : 'N/A';
  const totalWYDSeconds = finishedWYD.reduce((acc, curr) => acc + (curr.durationSeconds || 0), 0);

  let md = `---
export_date: ${format(new Date(), 'yyyy-MM-dd HH:mm:ss')}
date_range: ${startDateStr} to ${endDateStr}
completed_todos_count: ${completedTodos.length}
total_wyd_entries: ${finishedWYD.length}
total_logged_time: "${formatDuration(totalWYDSeconds)}"
average_mood_rating: "${avgMood} / 5"
---

# 📊 Time Management & Activity Log (${startDateStr} to ${endDateStr})

## 📋 Completed ToDos

`;

  if (completedTodos.length === 0) {
    md += `*No completed tasks in this period.*\n\n`;
  } else {
    completedTodos.forEach(t => {
      const schedTime = t.activeStartTime ? format(parseISO(t.activeStartTime), 'yyyy-MM-dd HH:mm') : 'Unscheduled';
      const compTime = t.completedTime ? format(parseISO(t.completedTime), 'yyyy-MM-dd HH:mm') : 'Done';
      
      let durationStr = 'N/A';
      if (t.activeStartTime && t.completedTime) {
        const secs = differenceInSeconds(parseISO(t.completedTime), parseISO(t.activeStartTime));
        durationStr = formatDuration(secs);
      }

      md += `- **[${schedTime} ➔ ${compTime}]** ${t.title}\n`;
      md += `  - Type: ${t.scheduleType === 'repeating' ? `Repeating (${t.recurrence?.frequency})` : 'One-Time'}\n`;
      if (t.description) md += `  - Description: ${t.description}\n`;
      md += `  - Time Spent Active: ${durationStr}\n\n`;
    });
  }

  md += `## ⏱️ What You Doing (WYD) Real-time Logs\n\n`;

  if (finishedWYD.length === 0) {
    md += `*No WYD log entries recorded in this period.*\n\n`;
  } else {
    finishedWYD.forEach((w, idx) => {
      const startFmt = format(parseISO(w.startTime), 'yyyy-MM-dd HH:mm:ss');
      const endFmt = w.endTime ? format(parseISO(w.endTime), 'yyyy-MM-dd HH:mm:ss') : 'Ongoing';
      const dur = formatDuration(w.durationSeconds);
      const moodInfo = w.mood ? MOOD_DEFINITIONS[w.mood] : null;

      md += `### ${idx + 1}. ${w.title}\n`;
      md += `- **Time Window:** ${startFmt} ➔ ${endFmt} (Duration: ${dur})\n`;
      if (moodInfo) {
        md += `- **Mood / Feeling:** ${moodInfo.emoji} ${moodInfo.rating}/5 (${moodInfo.label})\n`;
      }
      if (w.comment && w.comment.trim()) {
        md += `- **Reflection / Notes:** ${w.comment.trim()}\n`;
      }
      md += `\n`;
    });
  }

  md += `---
*Log exported automatically by TodoWYD App.*
`;

  return md;
}

export function generateTextExport(
  todos: TodoItem[],
  wydLogs: WYDLog[],
  startDateStr: string,
  endDateStr: string
): string {
  const md = generateMarkdownExport(todos, wydLogs, startDateStr, endDateStr);
  return md.replace(/---/g, '========================================')
           .replace(/#/g, '')
           .replace(/\*\*/g, '');
}

export function generateJsonExport(
  todos: TodoItem[],
  wydLogs: WYDLog[],
  startDateStr: string,
  endDateStr: string
): string {
  return JSON.stringify({
    metadata: {
      exportDate: new Date().toISOString(),
      dateRange: { start: startDateStr, end: endDateStr }
    },
    todos,
    wydLogs
  }, null, 2);
}

export function generateLLMPrompt(mdContent: string): string {
  return `Below is my activity and task log generated from my time-tracking todo app. Please perform a detailed productivity analysis:

1. **Time Breakdown & Efficiency**: Where did I spend the most time? Were there significant unproductive gaps or energy crashes?
2. **Mood & Energy Correlations**: Which tasks gave me high satisfaction (4-5 stars) versus low mood (1-2 stars)?
3. **Behavioral Patterns**: Analyze my reflection notes. What recurring distractions or mistakes did I note, and what actionable systems can I put in place to fix them?
4. **Actionable Plan**: Give me 3 concrete recommendations for next week.

--- LOG DATA BELOW ---
${mdContent}`;
}

export function generateTodoBackupJson(todos: TodoItem[]): string {
  const pkg: TodoBackupPackage = {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    todos: todos.map(t => ({
      ...t,
      // If completed or active, reset to scheduled status for clean import template
      status: t.status === 'completed' ? 'scheduled' : t.status
    }))
  };
  return JSON.stringify(pkg, null, 2);
}

export function parseAndValidateTodoPackage(jsonContent: string): TodoItem[] {
  const raw = JSON.parse(jsonContent);
  let rawTodos: TodoItem[] = [];

  if (Array.isArray(raw)) {
    rawTodos = raw;
  } else if (raw && Array.isArray(raw.todos)) {
    rawTodos = raw.todos;
  } else {
    throw new Error('Invalid JSON format. Expected an array of todos or a FocusPulse backup package.');
  }

  const now = new Date();
  const nowIso = now.toISOString();

  return rawTodos.map((t, idx) => {
    if (!t.title || typeof t.title !== 'string') {
      throw new Error(`Item at position ${idx + 1} is missing a valid title.`);
    }

    const scheduleType = t.scheduleType === 'one-time' ? 'one-time' : 'repeating';
    let nextSchedIso = t.nextScheduledTime;

    // Recalculate next scheduled time if repeating so it is fresh and aligned
    if (scheduleType === 'repeating' && t.recurrence) {
      const nextDate = calculateNextOccurrence(t.recurrence, now);
      nextSchedIso = nextDate.toISOString();
    } else if (!nextSchedIso) {
      nextSchedIso = nowIso;
    }

    return {
      id: t.id ? `imported-${t.id}-${Date.now()}` : `imported-todo-${Date.now()}-${idx}`,
      title: t.title.trim(),
      description: t.description ? t.description.trim() : undefined,
      scheduleType,
      oneTimeDateTime: t.oneTimeDateTime,
      recurrence: t.recurrence,
      nextScheduledTime: nextSchedIso,
      status: 'scheduled' as const,
      createdAt: nowIso
    };
  });
}

export function generateLLMTaskCreationPrompt(): string {
  return `Act as a productivity planner. Create a list of scheduled ToDos formatted as a JSON array for my FocusPulse todo app.

Output ONLY valid JSON matching this schema:
[
  {
    "title": "Task Title",
    "description": "Short explanation",
    "scheduleType": "repeating",
    "recurrence": {
      "frequency": "daily",
      "time": "09:00"
    }
  },
  {
    "title": "Weekly Review",
    "description": "Review priorities",
    "scheduleType": "repeating",
    "recurrence": {
      "frequency": "weekly",
      "time": "14:00",
      "daysOfWeek": [2]
    }
  }
]`;
}

export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
