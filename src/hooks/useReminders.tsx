import { useState, useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import { loadReminders, saveReminders, Reminder, ReminderFrequency, ReminderPriority } from '@/lib/store';
import { editReminder } from '@/lib/helpers';

interface RemindersContextValue {
  reminders: Reminder[];
  addReminder: (message: string, time: string, frequency?: ReminderFrequency, priority?: ReminderPriority) => Promise<void>;
  toggleReminder: (id: string) => Promise<void>;
  updateReminder: (id: string, patch: Partial<Pick<Reminder, 'message' | 'time' | 'frequency' | 'priority'>>) => Promise<void>;
  deleteReminder: (id: string) => Promise<void>;
  loading: boolean;
}

export function useReminders() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function init() {
      const loaded = await loadReminders();
      setReminders(loaded);
      setLoading(false);
    }
    init();
  }, []);

  const scheduleNotification = async (reminder: Reminder) => {
    if (!reminder.time) return null;
    try {
      const triggerDate = new Date(reminder.time);
      if (triggerDate > new Date()) {
        return await Notifications.scheduleNotificationAsync({
          content: { title: 'Reminder!', body: reminder.message, sound: true },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: triggerDate },
        });
      }
    } catch (e) {
      console.error('Notification scheduling failed', e);
    }
    return null;
  };

  const addReminder = async (message: string, time: string, frequency: ReminderFrequency = 'once', priority: ReminderPriority = 'normal') => {
    if (!message.trim()) {
      throw new Error('Message is required');
    }

    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const newReminder: Reminder = { id, message: message.trim(), time, isCompleted: false, frequency, priority };

    const next = [...reminders, newReminder];
    setReminders(next);
    await saveReminders(next);

    const notificationId = await scheduleNotification(newReminder);
    if (notificationId) {
      const updated = next.map(r => r.id === id ? { ...r, notificationId } : r);
      setReminders(updated);
      await saveReminders(updated);
    }
  };

  const updateReminder = async (id: string, patch: Partial<Pick<Reminder, 'message' | 'time' | 'frequency' | 'priority'>>) => {
    const existing = reminders.find(r => r.id === id);
    if (!existing) return;

    if (existing.notificationId) {
      try {
        await Notifications.cancelScheduledNotificationAsync(existing.notificationId);
      } catch (e) {
        console.error('Failed to cancel notification:', e);
      }
    }

    const next = editReminder(reminders, id, patch);
    setReminders(next);
    await saveReminders(next);

    if (patch.time) {
      const updatedReminder = next.find(r => r.id === id)!;
      const notificationId = await scheduleNotification(updatedReminder);
      if (notificationId) {
        const updated = next.map(r => r.id === id ? { ...r, notificationId } : r);
        setReminders(updated);
        await saveReminders(updated);
      }
    }
  };

  const toggleReminder = async (id: string) => {
    const next = reminders.map(r => r.id === id ? { ...r, isCompleted: !r.isCompleted } : r);
    setReminders(next);
    await saveReminders(next);

    // Cancel notification if completed
    const reminder = reminders.find(r => r.id === id);
    if (reminder?.notificationId && !reminder.isCompleted) {
      try {
        await Notifications.cancelScheduledNotificationAsync(reminder.notificationId);
      } catch (e) {
        console.error('Failed to cancel notification:', e);
      }
    }
  };

  const deleteReminder = async (id: string) => {
    const reminder = reminders.find(r => r.id === id);
    if (reminder?.notificationId) {
      await Notifications.cancelScheduledNotificationAsync(reminder.notificationId);
    }
    const next = reminders.filter(r => r.id !== id);
    setReminders(next);
    await saveReminders(next);
  };

  return {
    reminders,
    addReminder,
    toggleReminder,
    updateReminder,
    deleteReminder,
    loading,
  };
}