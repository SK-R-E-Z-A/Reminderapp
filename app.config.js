module.exports = ({ config }) => ({
  ...config,
  extra: {
    eas: {
      projectId: "7660319c-17d3-4179-b30f-3d431d31f953"
    }
  },
  owner: "s.k.reza",
  android: {
    package: "com.s.k.reza.reminderapp"
  },
  ios: {
    bundleIdentifier: "com.s.k.reza.reminderapp"
  }
});