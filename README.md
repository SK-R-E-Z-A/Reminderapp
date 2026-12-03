# ReminderApp

A minimalist, cross-platform reminder application built with Expo and React Native.

## Features

- **Quick Reminders**: Easily add reminders with a simple message and time.
- **Categorization**: Organize tasks with categories like Personal, Work, Health, Shopping, and more.
- **Priority Levels**: Set Low, Normal, or High priority for your tasks.
- **Notifications**: Local push notifications to keep you on track.
- **Persistent Storage**: Your reminders are saved locally using AsyncStorage.
- **Search & Filter**: Quickly find tasks or filter by completion status, today's tasks, or overdue ones.
- **Snooze Support**: Postpone reminders directly from the app.
- **Dark Mode Support**: Minimalist UI that looks great in any theme.

## Tech Stack

- **Framework**: [Expo](https://expo.dev/) (v57)
- **Library**: [React Native](https://reactnative.dev/) (v0.86)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **State Management**: Custom React Hooks
- **Persistence**: `@react-native-async-storage/async-storage`
- **Testing**: [Jest](https://jestjs.io/) & [React Testing Library](https://testing-library.com/docs/react-native-testing-library/intro/)

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or newer recommended)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- [Expo Go](https://expo.dev/client) app on your mobile device (for testing on physical hardware)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/ReminderApp.git
   cd ReminderApp
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

### Running the App

- **Web**: Press `w` in the terminal after starting Expo.
- **Android**: Press `a` (requires Android Studio or physical device).
- **iOS**: Press `i` (requires macOS and Xcode or physical device).

## Testing

Run the test suite using Jest:

```bash
npm test
```

For type checking:

```bash
npm run typecheck
```

## Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
