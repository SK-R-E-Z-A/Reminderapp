import { Reminder, ReminderPriority, PRIORITY_OPTIONS } from './types';

export type ReminderFilter = 'all' | 'active' | 'completed' | 'today' | 'overdue';

const PRIORITY_RANK: Record<ReminderPriority, number> = { high: 0, normal: 1, low: 2 };

/** Parse HH:MM into the next future local Date (today if still upcoming, else tomorrow). */
export function nextTriggerDate(time: string, from: Date = new Date()): Date | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!m) return null;
  const hours = Number(m[1]);
  const minutes = Number(m[2]);
  if (hours > 23 || minutes > 59) return null;
  const d = new Date(from);
  d.setSeconds(0, 0);
  d.setHours(hours, minutes, 0, 0);
  if (d.getTime() <= from.getTime()) d.setDate(d.getDate() + 1);
  return d;
}

/** Format a local Date as 'YYYY-MM-DD' (local calendar day, not UTC). */
export function formatLocalDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Combine a reminder's `date` + `time` into a due Date.
 * - Dated reminder: that calendar day at that local time. No roll-forward —
 *   a past date stays in the past (that's what "overdue" means).
 * - Time-only (legacy): roll forward to today, or tomorrow if already past.
 */
export function dueDateTime(reminder: Reminder, now: Date = new Date()): Date | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec((reminder.time || '').trim());
  if (!m) return null;
  const hours = Number(m[1]);
  const minutes = Number(m[2]);
  if (hours > 23 || minutes > 59) return null;

  const d = new Date(now);
  if (reminder.date && /^\d{4}-\d{2}-\d{2}$/.test(reminder.date)) {
    const [y, mo, day] = reminder.date.split('-').map(Number);
    d.setFullYear(y, mo - 1, day);
    d.setHours(hours, minutes, 0, 0);
    return d;
  }
  d.setHours(hours, minutes, 0, 0);
  if (d.getTime() <= now.getTime()) d.setDate(d.getDate() + 1);
  return d;
}

/** Check if a time represents today (same day by model definition) */
export function isTodayTime(time?: string, from: Date = new Date()): boolean {
  if (!time) return false;
  const m = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!m) return false;
  // HH:MM reminders are same-day by model; "today" = incomplete with a valid time
  return true;
}

/** Check if a reminder is overdue (date-aware: past dated reminders stay overdue) */
export function isOverdue(reminder: Reminder, from: Date = new Date()): boolean {
  if (reminder.isCompleted) return false;
  const due = dueDateTime(reminder, from);
  if (!due) return false;
  return due.getTime() < from.getTime();
}

/** Sort by completion, then due date-time, then priority */
export function sortReminders(reminders: Reminder[], now: Date = new Date()): Reminder[] {
  const dueTime = (r: Reminder) => dueDateTime(r, now)?.getTime() ?? Number.MAX_SAFE_INTEGER;
  return [...reminders].sort((a, b) => {
    if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
    const da = dueTime(a);
    const db = dueTime(b);
    if (da !== db) return da - db;
    const pa = PRIORITY_RANK[a.priority ?? 'normal'] ?? 1;
    const pb = PRIORITY_RANK[b.priority ?? 'normal'] ?? 1;
    return pa - pb;
  });
}

/** Return the next active reminder */
export function getNextReminder(reminders: Reminder[]): Reminder | null {
  const active = sortReminders(reminders.filter(r => !r.isCompleted));
  return active[0] || null;
}

/** Re-time a reminder N minutes from now, preserving its frequency and priority */
export function snoozeTime(reminder: Reminder, minutes: number): Reminder {
  const t = new Date(Date.now() + minutes * 60 * 1000);
  const time = `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
  return { ...reminder, time, isCompleted: false };
}

/** Return a new list with the reminder at `id` replaced by the patch (immutably) */
export function editReminder(
  reminders: Reminder[],
  id: string,
  patch: Partial<Pick<Reminder, 'message' | 'time' | 'frequency' | 'priority' | 'category' | 'notes'>>,
): Reminder[] {
  return reminders.map(r => (r.id === id ? { ...r, ...patch } : r));
}

/** Dot color for a priority; unknown/missing defaults to normal */
export function priorityColor(priority?: ReminderPriority): string {
  return PRIORITY_OPTIONS.find(p => p.value === priority)?.color
    ?? PRIORITY_OPTIONS.find(p => p.value === 'normal')!.color;
}

/** Filter reminders by status */
export function filterReminders(reminders: Reminder[], filter: ReminderFilter, from: Date = new Date()): Reminder[] {
  switch (filter) {
    case 'all':
      return reminders;
    case 'active':
      return reminders.filter(r => !r.isCompleted);
    case 'completed':
      return reminders.filter(r => r.isCompleted);
    case 'today':
      return reminders.filter(r => !r.isCompleted && isTodayTime(r.time, from));
    case 'overdue':
      return reminders.filter(r => isOverdue(r, from));
    default:
      return reminders;
  }
}

/** Search reminders by message */
export function searchReminders(reminders: Reminder[], query: string): Reminder[] {
  if (!query.trim()) return reminders;
  const lower = query.toLowerCase();
  return reminders.filter(r => r.message.toLowerCase().includes(lower));
}

/** Return a new list with the reminder at `id` replaced by the patch (immutably) */
export function getReminderStats(reminders: Reminder[], from: Date = new Date()) {
  return {
    total: reminders.length,
    completed: reminders.filter(r => r.isCompleted).length,
    pending: reminders.filter(r => !r.isCompleted).length,
    overdue: reminders.filter(r => isOverdue(r, from)).length,
    today: reminders.filter(r => !r.isCompleted && isTodayTime(r.time, from)).length,
  };
}

/** Return the active count (reminders with time) */
export function getActiveCount(reminders: Reminder[]): number {
  return reminders.filter(r => !r.isCompleted && r.time).length;
}

/** Return the completed count */
export function getCompletedCount(reminders: Reminder[]): number {
  return reminders.filter(r => r.isCompleted).length;
}