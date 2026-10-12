module.exports = {
  SchedulableTriggerInputTypes: { DATE: 'date' },
  scheduleNotificationAsync: async () => 'mock-notif-' + Math.random().toString(36).slice(2),
  cancelScheduledNotificationAsync: async () => Promise.resolve(),
  setNotificationListener: () => ({ remove: () => {} }),
  getPermissionsAsync: async () => ({ canSendAsync: true }),
  requestPermissionsAsync: async () => ({ granted: true }),
};
