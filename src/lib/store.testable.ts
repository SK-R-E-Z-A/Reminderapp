import { Reminder } from './store';

export type { Reminder } from './store';

let mockStore: Reminder[] = [];

export async function loadReminders(): Promise<Reminder[]> {
  return mockStore;
}

export async function saveReminders(reminders: Reminder[]) {
  mockStore = reminders;
}
