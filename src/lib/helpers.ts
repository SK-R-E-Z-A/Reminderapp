import { Reminder, ReminderFrequency } from './types';

// Helper functions for sorting and filtering
export function getPriorityReminder(reminders: Reminder[]): Reminder {
  if (reminders.length === 0) throw new Error('No reminders');

  const active = reminders.filter(r => !r.isCompleted);
  const fallback = reminders.find(r => r.isCompleted) || reminders[0];

  if (active.length === 0) return fallback;

  return [...active].sort((a, b) => {
    if (a.isCompleted !== b.isCompleted) return a.isCompleted ? -1 : 1;
    if (a.time && b.time) return a.time.localeCompare(b.time);
    return 0;
  })[0];
}

export function getNextReminder(reminders: Reminder[]): Reminder | null {
  const active = reminders.filter(r => !r.isCompleted);
  if (active.length === 0) return null;
  return [...active].sort((a, b) => a.time?.localeCompare(b.time) || 0)[0] || null;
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