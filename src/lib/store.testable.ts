export interface Reminder {
  id: string;
  message: string;
  time: string;
  isCompleted: boolean;
  notificationId?: string;
}

const STORAGE_KEY = '@reminderapp:reminders';

let mockStore: Reminder[] = [];

export async function loadReminders(): Promise<Reminder[]> {
  return mockStore;
}

export async function saveReminders(reminders: Reminder[]) {
  mockStore = reminders;
}
