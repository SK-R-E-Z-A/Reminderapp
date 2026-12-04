import AsyncStorage from '@react-native-async-storage/async-storage';

export type ReminderFrequency = 'once' | 'daily' | 'weekly' | 'monthly' | 'yearly';
export type ReminderPriority = 'low' | 'normal' | 'high';

export interface Reminder {
  id: string;
  message: string;
  time: string;
  isCompleted: boolean;
  frequency?: ReminderFrequency;
  priority?: ReminderPriority;
  category?: string;
  notes?: string;
  date?: string; // 'YYYY-MM-DD' local day; absent = legacy time-only (today/tomorrow roll-forward)
  notificationId?: string;
}

export interface ReminderStats {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
  today: number;
}

export interface ReminderCategory {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export interface SnoozeOption {
  label: string;
  minutes: number;
}

export const DEFAULT_CATEGORIES: ReminderCategory[] = [
  { id: 'personal', name: 'Personal', color: '#007AFF', icon: 'person' },
  { id: 'work', name: 'Work', color: '#34C759', icon: 'briefcase' },
  { id: 'health', name: 'Health', color: '#FF9500', icon: 'heart' },
  { id: 'shopping', name: 'Shopping', color: '#AF52DE', icon: 'cart' },
  { id: 'other', name: 'Other', color: '#8E8E93', icon: 'more' },
];

export const SNOOZE_OPTIONS: SnoozeOption[] = [
  { label: '5 min', minutes: 5 },
  { label: '15 min', minutes: 15 },
  { label: '30 min', minutes: 30 },
  { label: '1 hour', minutes: 60 },
  { label: '3 hours', minutes: 180 },
  { label: 'Tomorrow', minutes: 1440 },
];

export const PRIORITY_OPTIONS: { value: ReminderPriority; label: string; color: string }[] = [
  { value: 'low', label: 'Low', color: '#8E8E93' },
  { value: 'normal', label: 'Normal', color: '#007AFF' },
  { value: 'high', label: 'High', color: '#FF3B30' },
];

export const FREQUENCY_OPTIONS: { value: ReminderFrequency; label: string; description: string }[] = [
  { value: 'once', label: 'Once', description: 'One time only' },
  { value: 'daily', label: 'Daily', description: 'Every day' },
  { value: 'weekly', label: 'Weekly', description: 'Every week on this day' },
  { value: 'monthly', label: 'Monthly', description: 'Every month on this date' },
  { value: 'yearly', label: 'Yearly', description: 'Every year on this date' },
];

const STORAGE_KEY = '@reminderapp:reminders';
const CATEGORIES_KEY = '@reminderapp:categories';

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

export async function loadCategories(): Promise<ReminderCategory[]> {
  try {
    const raw = await AsyncStorage.getItem(CATEGORIES_KEY);
    return raw ? (JSON.parse(raw) as ReminderCategory[]) : DEFAULT_CATEGORIES;
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

export async function saveCategories(categories: ReminderCategory[]) {
  try {
    await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
  } catch {
    // Silently fail
  }
}

export async function addCategory(category: ReminderCategory) {
  const categories = await loadCategories();
  if (categories.some(c => c.id === category.id)) return;
  await saveCategories([...categories, category]);
}

export async function deleteCategory(id: string) {
  const [categories, reminders] = await Promise.all([loadCategories(), loadReminders()]);
  await saveCategories(categories.filter(c => c.id !== id));
  await saveReminders(reminders.map(r => (r.category === id ? { ...r, category: 'other' } : r)));
}

export async function getReminderStats(reminders: Reminder[]): Promise<ReminderStats> {
  const now = new Date();
  const overdue = reminders.filter(r => {
    if (r.isCompleted || !r.time) return false;
    const m = /^(\d{1,2}):(\d{2})$/.exec(r.time.trim());
    if (!m) return false;
    const due = new Date(now);
    due.setSeconds(0, 0);
    due.setHours(Number(m[1]), Number(m[2]), 0, 0);
    return due.getTime() < now.getTime();
  }).length;

  return {
    total: reminders.length,
    completed: reminders.filter(r => r.isCompleted).length,
    pending: reminders.filter(r => !r.isCompleted).length,
    overdue,
    today: reminders.filter(r => !r.isCompleted && !!r.time).length,
  };
}
