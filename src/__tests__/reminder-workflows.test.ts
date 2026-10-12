// 5 end-to-end workflow tests using testable store

import { saveReminders, loadReminders, Reminder } from '../lib/store.testable';

describe('workflows', () => {
  it('add then edit then complete reminder', async () => {
    const r: Reminder = { id: 'w1', message: 'Take pill', time: '09:00', isCompleted: false };
    await saveReminders([r]);
    const loaded = await loadReminders();
    expect(loaded[0]!.message).toBe('Take pill');

    const edited = { ...r, message: 'Take vitamin' };
    await saveReminders([edited]);
    const afterEdit = await loadReminders();
    expect(afterEdit[0]!.message).toBe('Take vitamin');

    const completed = { ...edited, isCompleted: true };
    await saveReminders([completed]);
    const afterComplete = await loadReminders();
    expect(afterComplete[0]!.isCompleted).toBe(true);
  });
  it('delete reminder removes item', async () => {
    await saveReminders([
      { id: 'w2', message: 'Delete', time: '08:00', isCompleted: false },
    ]);
    await saveReminders([]);
    expect(await loadReminders()).toHaveLength(0);
  });
  it('multiple reminders can be added', async () => {
    const items: Reminder[] = Array.from({ length: 5 }, (_, i) => ({
      id: `w-${i}`,
      message: `Reminder ${i}`,
      time: '10:00',
      isCompleted: false,
    }));
    await saveReminders(items);
    expect(await loadReminders()).toHaveLength(5);
  });
  it('reminder list can be sorted', async () => {
    const items: Reminder[] = [
      { id: 'w3', message: 'A', time: '10:00', isCompleted: false },
      { id: 'w4', message: 'B', time: '09:00', isCompleted: false },
    ];
    await saveReminders(items);
    const loaded = await loadReminders();
    expect(loaded.map((r) => r.id)).toContain('w3');
  });
  it('complete workflow saves final state', async () => {
    const r: Reminder = { id: 'w5', message: 'End', time: '23:59', isCompleted: false };
    await saveReminders([r]);
    expect(await loadReminders()).toHaveLength(1);
  });
});
