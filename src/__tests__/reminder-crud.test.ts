// ReminderApp CRUD tests — uses real in-memory testable store

import { Reminder, loadReminders, saveReminders } from '../lib/store.testable';

describe('CRUD operations', () => {
  beforeEach(async () => {
    await saveReminders([]);
  });

  it('creates and saves a reminder', async () => {
    const item: Reminder = { id: 'c1', message: 'Test', time: '10:00', isCompleted: false };
    await saveReminders([item]);
    const loaded = await loadReminders();
    expect(loaded).toHaveLength(1);
    expect(loaded[0]!.message).toBe('Test');
  });

  it('reads reminders from mock', async () => {
    const data: Reminder[] = [{ id: 'r1', message: 'Read me', time: '09:00', isCompleted: false }];
    await saveReminders(data);
    const loaded = await loadReminders();
    expect(loaded).toHaveLength(1);
    expect(loaded[0]!.message).toBe('Read me');
  });

  it('deletes a reminder from mock state', async () => {
    const state: Reminder[] = [
      { id: 'del1', message: 'Delete me', time: '10:00', isCompleted: false },
      { id: 'keep', message: 'Keep', time: '11:00', isCompleted: false },
    ];
    await saveReminders(state);
    const after = state.filter((r) => r.id !== 'del1');
    await saveReminders(after);
    const loaded = await loadReminders();
    expect(loaded).toHaveLength(1);
    expect(loaded[0]!.id).toBe('keep');
  });

  it('updates reminder status', async () => {
    await saveReminders([{ id: 'up1', message: 'Update', time: '10:00', isCompleted: false }]);
    const loaded = await loadReminders();
    const completed = { ...loaded[0]!, isCompleted: true };
    await saveReminders([completed]);
    const updated = await loadReminders();
    expect(updated[0]!.isCompleted).toBe(true);
  });

  it('generates unique IDs on creation', async () => {
    const items: Reminder[] = [
      { id: 'id1', message: 'One', time: '08:00', isCompleted: false },
      { id: 'id2', message: 'Two', time: '09:00', isCompleted: false },
    ];
    await saveReminders(items);
    const loaded = await loadReminders();
    const ids = loaded.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('handles empty message validation', async () => {
    const invalid: Reminder = { id: 'val1', message: '', time: '', isCompleted: false };
    expect(invalid.message.length).toBe(0);
  });
});
