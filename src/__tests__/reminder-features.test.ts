// Tests for snooze frequency preservation, priority default, and edit

import {
  snoozeTime,
  editReminder,
  priorityColor,
  nextTriggerDate,
  filterReminders,
  sortReminders,
  isOverdue,
} from '../lib/helpers';
import { Reminder, PRIORITY_OPTIONS } from '../lib/types';
import { saveReminders, loadReminders } from '../lib/store.testable';

describe('snooze preserves frequency', () => {
  it('keeps weekly frequency when snoozed', () => {
    const r: Reminder = { id: 's1', message: 'Standup', time: '09:00', isCompleted: false, frequency: 'weekly' };
    const snoozed = snoozeTime(r, 15);
    expect(snoozed.frequency).toBe('weekly');
    expect(snoozed.id).toBe('s1');
    expect(snoozed.message).toBe('Standup');
    expect(snoozed.isCompleted).toBe(false);
  });

  it('keeps daily frequency and produces a valid HH:mm time', () => {
    const r: Reminder = { id: 's2', message: 'Pill', time: '08:00', isCompleted: true, frequency: 'daily' };
    const snoozed = snoozeTime(r, 30);
    expect(snoozed.frequency).toBe('daily');
    expect(/^\d{2}:\d{2}$/.test(snoozed.time)).toBe(true);
    // Snoozing re-activates a completed reminder
    expect(snoozed.isCompleted).toBe(false);
  });

  it('keeps an absent frequency absent', () => {
    const r: Reminder = { id: 's3', message: 'Once', time: '12:00', isCompleted: false };
    expect(snoozeTime(r, 5).frequency).toBeUndefined();
  });

  it('does not mutate the original reminder', () => {
    const r: Reminder = { id: 's4', message: 'Keep', time: '10:00', isCompleted: false, frequency: 'monthly' };
    const timeBefore = r.time;
    snoozeTime(r, 60);
    expect(r.time).toBe(timeBefore);
  });
});

describe('priority defaults', () => {
  it('missing priority renders as normal', () => {
    const normal = PRIORITY_OPTIONS.find(p => p.value === 'normal')!;
    expect(normal).toBeDefined();
    expect(priorityColor(undefined)).toBe(normal.color);
  });

  it('low and high priorities map to their colors', () => {
    const low = PRIORITY_OPTIONS.find(p => p.value === 'low')!;
    const high = PRIORITY_OPTIONS.find(p => p.value === 'high')!;
    expect(priorityColor('low')).toBe(low.color);
    expect(priorityColor('high')).toBe(high.color);
  });

  it('unknown priority falls back to normal', () => {
    const normal = PRIORITY_OPTIONS.find(p => p.value === 'normal')!;
    expect(priorityColor('urgent' as never)).toBe(normal.color);
  });
});

describe('edit updates reminder', () => {
  it('editReminder patches the target reminder only', () => {
    const list: Reminder[] = [
      { id: 'e1', message: 'Old', time: '08:00', isCompleted: false, frequency: 'once' },
      { id: 'e2', message: 'Untouched', time: '09:00', isCompleted: false },
    ];
    const updated = editReminder(list, 'e1', { message: 'New', time: '10:30', priority: 'high', frequency: 'daily' });
    const target = updated.find(r => r.id === 'e1')!;
    expect(target.message).toBe('New');
    expect(target.time).toBe('10:30');
    expect(target.priority).toBe('high');
    expect(target.frequency).toBe('daily');
    expect(updated.find(r => r.id === 'e2')!.message).toBe('Untouched');
    // Original list untouched (immutable update)
    expect(list[0]!.message).toBe('Old');
  });

  it('edited reminder persists through save/load', async () => {
    const r: Reminder = { id: 'e3', message: 'Before', time: '11:00', isCompleted: false };
    const updated = editReminder([r], 'e3', { message: 'After', time: '12:00' });
    await saveReminders(updated);
    const loaded = await loadReminders();
    expect(loaded.find(x => x.id === 'e3')!.message).toBe('After');
    expect(loaded.find(x => x.id === 'e3')!.time).toBe('12:00');
  });

  it('editing a missing id returns the list unchanged', () => {
    const list: Reminder[] = [{ id: 'e4', message: 'X', time: '07:00', isCompleted: false }];
    expect(editReminder(list, 'nope', { message: 'Y' })).toEqual(list);
  });
});

describe('nextTriggerDate', () => {
  it('parses HH:MM into a future Date today when still upcoming', () => {
    const from = new Date(2026, 0, 15, 8, 0, 0);
    const d = nextTriggerDate('09:30', from)!;
    expect(d.getFullYear()).toBe(2026);
    expect(d.getMonth()).toBe(0);
    expect(d.getDate()).toBe(15);
    expect(d.getHours()).toBe(9);
    expect(d.getMinutes()).toBe(30);
  });

  it('rolls to tomorrow when the time has already passed', () => {
    const from = new Date(2026, 0, 15, 10, 0, 0);
    const d = nextTriggerDate('09:00', from)!;
    expect(d.getDate()).toBe(16);
    expect(d.getHours()).toBe(9);
  });

  it('rejects invalid times', () => {
    expect(nextTriggerDate('25:00')).toBeNull();
    expect(nextTriggerDate('abc')).toBeNull();
    expect(nextTriggerDate('')).toBeNull();
  });
});

describe('filter and sort', () => {
  const list: Reminder[] = [
    { id: 'a', message: 'Done', time: '08:00', isCompleted: true, priority: 'high' },
    { id: 'b', message: 'Later', time: '18:00', isCompleted: false, priority: 'low' },
    { id: 'c', message: 'Soon', time: '09:00', isCompleted: false, priority: 'high' },
  ];

  it('filters active completed today overdue', () => {
    const from = new Date(2026, 0, 15, 12, 0, 0);
    expect(filterReminders(list, 'active')).toHaveLength(2);
    expect(filterReminders(list, 'completed')).toHaveLength(1);
    expect(filterReminders(list, 'today').map(r => r.id).sort()).toEqual(['b', 'c']);
    expect(isOverdue({ id: 'o', message: 'Past', time: '09:00', date: '2026-01-14', isCompleted: false }, from)).toBe(true);
    expect(filterReminders(
      [{ id: 'o', message: 'Past', time: '09:00', date: '2026-01-14', isCompleted: false }],
      'overdue',
      from,
    )).toHaveLength(1);
  });

  it('sorts incomplete first then by time then priority', () => {
    const sorted = sortReminders(list);
    expect(sorted.map(r => r.id)).toEqual(['c', 'b', 'a']);
  });
});
