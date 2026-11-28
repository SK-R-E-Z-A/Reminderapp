import { Reminder, ReminderPriority, PRIORITY_OPTIONS } from './types';

export function getNextReminder(reminders: Reminder[]): Reminder | null {
  const active = reminders.filter(r => !r.isCompleted);
  if (active.length === 0) return null;
  return [...active].sort((a, b) => a.time?.localeCompare(b.time) || 0)[0] || null;
}

/** Re-time a reminder N minutes from now, preserving its frequency and priority. */
export function snoozeTime(reminder: Reminder, minutes: number): Reminder {
  const t = new Date(Date.now() + minutes * 60 * 1000);
  const time = `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
  return { ...reminder, time, isCompleted: false };
}

/** Return a new list with the reminder at `id` replaced by the patch (immutably). */
export function editReminder(
  reminders: Reminder[],
  id: string,
  patch: Partial<Pick<Reminder, 'message' | 'time' | 'frequency' | 'priority'>>,
): Reminder[] {
  return reminders.map(r => (r.id === id ? { ...r, ...patch } : r));
}

/** Dot color for a priority; unknown/missing defaults to normal. */
export function priorityColor(priority?: ReminderPriority): string {
  return PRIORITY_OPTIONS.find(p => p.value === priority)?.color
    ?? PRIORITY_OPTIONS.find(p => p.value === 'normal')!.color;
}

export function filterReminders(reminders: Reminder[], filter: 'all' | 'active' | 'completed'): Reminder[] {
  switch (filter) {
    case 'all': return reminders;
    case 'active': return reminders.filter(r => !r.isCompleted && r.time);
    case 'completed': return reminders.filter(r => r.isCompleted);
    default: return reminders;
  }
}

export function searchReminders(reminders: Reminder[], query: string): Reminder[] {
  if (!query.trim()) return reminders;
  const lower = query.toLowerCase();
  return reminders.filter(r => r.message.toLowerCase().includes(lower));
}

export function getActiveCount(reminders: Reminder[]): number {
  return reminders.filter(r => !r.isCompleted && r.time).length;
}

export function getCompletedCount(reminders: Reminder[]): number {
  return reminders.filter(r => r.isCompleted).length;
}