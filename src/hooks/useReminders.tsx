import { useState, useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import { loadReminders, saveReminders, Reminder } from '@/lib/store';

export type ReminderFrequency = 'once' | 'daily' | 'weekly' | 'monthly' | 'yearly';

interface RemindersContextValue {
  reminders: Reminder[];
  addReminder: (message: string, time: string, frequency?: ReminderFrequency) => Promise<void>;
  toggleReminder: (id: string) => Promise<void>;
  deleteReminder: (id: string) => Promise<void>;
  loading: boolean;
  getCategoryColor: (id: string) => string;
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

  const addReminder = async (message: string, time: string, frequency: ReminderFrequency = 'once') => {
    if (!message.trim()) {
      throw new Error('Message is required');
    }

    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const newReminder: Reminder = { id, message: message.trim(), time, isCompleted: false };

    const next = [...reminders, newReminder];
    setReminders(next);
    await saveReminders(next);

    // Schedule notification
    if (time) {
      try {
        const triggerDate = new Date(time);
        if (triggerDate > new Date()) {
          const notificationId = await Notifications.scheduleNotificationAsync({
            content: { title: 'Reminder!', body: message, sound: true },
            trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: triggerDate },
          });

          const updated = next.map(r => r.id === id ? { ...r, notificationId } : r);
          setReminders(updated);
          await saveReminders(updated);
        }
      } catch (e) {
        console.error('Notification scheduling failed', e);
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
    deleteReminder,
    loading,
  };
}