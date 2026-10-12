// ReminderApp automated tests — persistence (using testable store)

import { loadReminders, saveReminders, Reminder } from '../lib/store.testable';

describe('persistence', () => {
  beforeEach(() => {
    // Reset mock store
    const mod = require('../lib/store.testable');
    mod.mockStore = [];
  });

  it('loads empty array when storage empty', async () => {
    const r = await loadReminders();
    expect(r).toEqual([]);
  });

  it('saves and retrieves reminders', async () => {
    const item: Reminder = { id: 'r1', message: 'Drink water', time: '12:00', isCompleted: false };
    await saveReminders([item]);
    const loaded = await loadReminders();
    expect(loaded).toHaveLength(1);
    expect(loaded[0]!.message).toBe('Drink water');
  });

  it('handles reload after save', async () => {
    await saveReminders([]);
    expect(await loadReminders()).toEqual([]);
  });

  it('saves multiple reminders', async () => {
    const items: Reminder[] = [
      { id: '1', message: 'First', time: '08:00', isCompleted: false },
      { id: '2', message: 'Second', time: '12:00', isCompleted: true },
    ];
    await saveReminders(items);
    const loaded = await loadReminders();
    expect(loaded).toHaveLength(2);
  });

  it('overwrites existing data on save', async () => {
    await saveReminders([{ id: 'a', message: 'Old', time: '08:00', isCompleted: false }]);
    await saveReminders([{ id: 'b', message: 'New', time: '09:00', isCompleted: false }]);
    expect(await loadReminders()).toHaveLength(1);
    expect((await loadReminders())[0]!.message).toBe('New');
  });
});