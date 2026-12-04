import { dueDateTime, isOverdue, sortReminders, snoozeTime } from '../lib/helpers';
import { Reminder } from '../lib/store';

describe('Helpers & Date Scheduling', () => {
  const baseReminder: Reminder = {
    id: '1',
    message: 'Test Reminder',
    time: '14:30',
    isCompleted: false,
    priority: 'medium',
    category: 'personal',
  };

  test('dueDateTime combines date and time correctly', () => {
    const now = new Date('2026-12-05T10:00:00');

    // With explicit date
    const dated: Reminder = { ...baseReminder, date: '2026-12-10' };
    const dt = dueDateTime(dated, now);
    expect(dt).not.toBeNull();
    expect(dt?.getFullYear()).toBe(2026);
    expect(dt?.getMonth()).toBe(11); // December (0-indexed)
    expect(dt?.getDate()).toBe(10);
    expect(dt?.getHours()).toBe(14);
    expect(dt?.getMinutes()).toBe(30);

    // Without date (legacy time-only -> today or tomorrow)
    const timeOnly: Reminder = { ...baseReminder, time: '08:00' }; // 8am is in past relative to 10am -> tomorrow
    const dtTimeOnly = dueDateTime(timeOnly, now);
    expect(dtTimeOnly?.getDate()).toBe(6); // Dec 6
  });

  test('isOverdue correctly identifies overdue reminders', () => {
    const now = new Date('2026-12-05T12:00:00');

    // Past dated reminder
    const overdueDated: Reminder = { ...baseReminder, date: '2026-12-04', time: '14:30' };
    expect(isOverdue(overdueDated, now)).toBe(true);

    // Future dated reminder
    const futureDated: Reminder = { ...baseReminder, date: '2026-12-06', time: '14:30' };
    expect(isOverdue(futureDated, now)).toBe(false);
  });

  test('sortReminders puts completed last and sorts by due date-time then priority', () => {
    const now = new Date('2026-12-05T10:00:00');
    const r1: Reminder = { ...baseReminder, id: '1', date: '2026-12-05', time: '15:00', priority: 'low' };
    const r2: Reminder = { ...baseReminder, id: '2', date: '2026-12-05', time: '12:00', priority: 'high' };
    const r3: Reminder = { ...baseReminder, id: '3', date: '2026-12-05', time: '12:00', priority: 'low', isCompleted: true };

    const sorted = sortReminders([r1, r2, r3], now);
    expect(sorted[0].id).toBe('2'); // earlier time
    expect(sorted[1].id).toBe('1'); // later time
    expect(sorted[2].id).toBe('3'); // completed last
  });
});
