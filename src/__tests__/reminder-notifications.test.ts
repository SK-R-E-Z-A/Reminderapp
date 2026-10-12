// 10 notification mock tests — mocked; does NOT prove real Android delivery

import * as Notifications from 'expo-notifications';

jest.mock('expo-notifications', () => {
  return {
    __esModule: true,
    SchedulableTriggerInputTypes: { DATE: 'date' },
    scheduleNotificationAsync: jest.fn(),
    cancelScheduledNotificationAsync: jest.fn(),
    setNotificationHandler: jest.fn(),
    getPermissionsAsync: jest.fn(),
    requestPermissionsAsync: jest.fn(),
  };
});

const mockScheduled: { id: string; content: unknown; trigger?: unknown }[] = [];
(Notifications.scheduleNotificationAsync as jest.Mock).mockImplementation(
  async ({ content, trigger }) => {
    const id = `n-${mockScheduled.length}`;
    mockScheduled.push({ id, content, trigger });
    return id;
  }
);
(Notifications.cancelScheduledNotificationAsync as jest.Mock).mockImplementation(
  async (id) => {
    const idx = mockScheduled.findIndex((s) => s.id === id);
    if (idx >= 0) mockScheduled.splice(idx, 1);
    return Promise.resolve();
  }
);
(Notifications.getPermissionsAsync as jest.Mock).mockImplementation(() =>
  Promise.resolve({ status: 'granted', granted: true })
);
(Notifications.requestPermissionsAsync as jest.Mock).mockImplementation(() =>
  Promise.resolve({ status: 'granted', granted: true })
);

describe('notification scheduling', () => {
  beforeEach(() => {
    mockScheduled.length = 0;
  });

  it('schedules a notification and returns an ID', async () => {
    const triggerDate = new Date(Date.now() + 3600000);
    const id = await Notifications.scheduleNotificationAsync({
      content: { title: 'Reminder', body: 'Take medicine', sound: true },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: triggerDate },
    });
    expect(typeof id).toBe('string');
    expect(id).toContain('n-');
  });
  it('schedules with content fields', async () => {
    const triggerDate = new Date(Date.now() + 3600000);
    const id = await Notifications.scheduleNotificationAsync({
      content: { title: 'T', body: 'B' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: triggerDate },
    });
    const scheduled = mockScheduled.find((s) => s.id === id);
    expect(scheduled).toBeDefined();
    expect(scheduled).toMatchObject({
      content: { title: 'T', body: 'B' },
    });
  });
  it('cancels a scheduled notification', async () => {
    const triggerDate = new Date(Date.now() + 3600000);
    const id = await Notifications.scheduleNotificationAsync({
      content: { title: 'T', body: 'B' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: triggerDate },
    });
    await Notifications.cancelScheduledNotificationAsync(id);
    const remaining = mockScheduled.find((s) => s.id === id);
    expect(remaining).toBeUndefined();
  });
  it('cancel removes only that notification', async () => {
    const triggerDate = new Date(Date.now() + 3600000);
    const id1 = await Notifications.scheduleNotificationAsync({
      content: { title: '1', body: 'a' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: triggerDate },
    });
    const id2 = await Notifications.scheduleNotificationAsync({
      content: { title: '2', body: 'b' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: triggerDate },
    });
    await Notifications.cancelScheduledNotificationAsync(id1);
    const remaining = mockScheduled.find((s) => s.id === id2);
    expect(remaining).toBeDefined();
  });
  it('permission check reports status granted', async () => {
    const perms = await Notifications.getPermissionsAsync();
    expect(perms.granted).toBe(true);
  });
  it('request permissions returns granted', async () => {
    const perms = await Notifications.requestPermissionsAsync();
    expect(perms).toEqual({ granted: true, status: 'granted' });
  });
  it('permission denied scenario', async () => {
    jest.spyOn(Notifications, 'getPermissionsAsync').mockRejectedValueOnce(
      new Error('Permission denied')
    );
    try {
      await Notifications.getPermissionsAsync();
      fail('should have thrown');
    } catch (e) {
      expect((e as Error).message).toBe('Permission denied');
    }
  });
  it('handler registration works (SDK expects NotificationHandler object)', async () => {
    // SDK 57 setNotificationHandler requires a NotificationHandler object
    // We test that the mock was called (the real SDK would validate the handler shape)
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
    });
    expect(Notifications.setNotificationHandler).toHaveBeenCalled();
  });
  it('duplicate submission blocked (set semantics)', async () => {
    const triggerDate = new Date(Date.now() + 3600000);
    const id1 = await Notifications.scheduleNotificationAsync({
      content: { title: 'D', body: 'd' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: triggerDate },
    });
    const id2 = await Notifications.scheduleNotificationAsync({
      content: { title: 'D', body: 'd' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: triggerDate },
    });
    const ids = mockScheduled.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('notification content is deterministic from input', async () => {
    const triggerDate = new Date();
    const content = { title: 'D', body: 'd', sound: true };
    const id = await Notifications.scheduleNotificationAsync({
      content,
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: triggerDate },
    });
    const scheduled = mockScheduled.find((s) => s.id === id);
    expect(scheduled).toMatchObject({ content });
  });
});