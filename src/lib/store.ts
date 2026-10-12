import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Reminder {
  id: string;
  message: string;
  time: string; // ISO format or HH:mm
  isCompleted: boolean;
  notificationId?: string;
}

const STORAGE_KEY = '@reminderapp:reminders';

export async function loadReminders(): Promise<Reminder[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Reminder[]) : [];
  } catch {
    return [];
  }
}

export async function saveReminders(reminders: Reminder[]) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(reminders));
  } catch {
    // Silently fail as memory state is primary
  }
}
