# ReminderApp

A minimalist, feature-rich reminder app built with React Native & Expo.

## Features

- ✨ Clean, minimalist UI design
- 🌓 Dark/Light mode support
- ⏰ Custom time picker modal
- 🔄 Repeat frequencies: Once, Daily, Weekly, Monthly, Yearly
- 🕐 Snooze options: 5min, 15min, 30min, 1hr, 3hr, Tomorrow
- ✅ Complete/Active toggle
- 🗑️ Delete reminders
- 💾 Async persistence
- 🔔 Expo notifications
- 📱 Full TypeScript support

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm start

# Run on specific platform
npm run android
npm run ios
npm run web
```

## Project Structure

```
src/
├── components/
│   ├── themed-text.tsx    # Themed typography component
│   └── themed-view.tsx    # Themed container component
├── constants/
│   └── theme.ts           # Color tokens and theme config
├── hooks/
│   ├── useReminders.tsx   # Reminder management logic
│   └── use-theme.ts       # Theme hook
├── lib/
│   ├── store.ts           # Persistence layer
│   ├── store.testable.ts  # Test mock store
│   └── types.ts           # Type definitions
└── index.tsx              # Main app component
```

## Testing

```bash
npm test
```

All 51 tests passing:
- Reminder CRUD operations
- Persistence
- Notifications
- Validation
- Workflow tests
- Timer calculations
- Edge cases

## Tech Stack

- React Native 0.86.3
- Expo SDK 57
- TypeScript
- Expo Notifications
- React Native Safe Area Context
- AsyncStorage

## Build

```bash
# Development
npm start

# Build for production
eas build --profile production --platform android
```

## Theme Tokens

```typescript
Colors = {
  text: '#111111',
  textSecondary: '#6B6B70',
  textTertiary: '#9A9AA0',
  background: '#FFFFFF',
  surface: '#F7F7F8',
  surfaceElevated: '#FFFFFF',
  tint: '#007AFF',
  tintMuted: '#E5F1FF',
  border: '#E6E6EA',
  destructive: '#FF3B30',
  success: '#34C759',
}
```

## License

Private project
