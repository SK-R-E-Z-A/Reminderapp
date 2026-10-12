import { createContext, useContext, useState, useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import { loadReminders, saveReminders, Reminder } from '@/lib/store';

interface RemindersContextValue {
  reminders: Reminder[];
  addReminder: (message: string, time: string) => Promise<void>;
  toggleReminder: (id: string) => Promise<void>;
  deleteReminder: (id: string) => Promise<void>;
  loading: boolean;
}

const RemindersContext = createContext<RemindersContextValue | undefined>(undefined);

export function RemindersProvider({ children }: { children: React.ReactNode }) {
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

  const addReminder = async (message: string, time: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const newReminder: Reminder = { id, message, time, isCompleted: false };

    const next = [...reminders, newReminder];
    setReminders(next);
    await saveReminders(next);

    // Schedule notification
    try {
      const triggerDate = new Date(time);
      if (triggerDate > new Date()) {
        const notificationId = await Notifications.scheduleNotificationAsync({
          content: { title: 'Reminder!', body: message, sound: true },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: triggerDate },
        });
        // Update reminder with notification ID
        const updated = next.map(r => r.id === id ? { ...r, notificationId } : r);
        setReminders(updated);
        await saveReminders(updated);
      }
    } catch (e) {
      console.error('Notification scheduling failed', e);
    }
  };

  const toggleReminder = async (id: string) => {
    const next = reminders.map(r => r.id === id ? { ...r, isCompleted: !r.isCompleted } : r);
    setReminders(next);
    await saveReminders(next);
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

  return (
    <RemindersContext.Provider value={{ reminders, addReminder, toggleReminder, deleteReminder, loading }}>
      {children}
    </RemindersContext.Provider>
  );
}

export function useReminders() {
  const ctx = useContext(RemindersContext);
  if (!ctx) throw new Error('useReminders must be used within RemindersProvider');
  return ctx;
}
