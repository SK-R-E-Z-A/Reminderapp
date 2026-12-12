# ReminderApp

A minimalist, cross-platform reminder app built with Expo + React Native, with a lightweight Flask API backend.

[![Expo](https://img.shields.io/badge/Expo-v57-purple)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React%20Native-v0.86-61dafb)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6)](https://www.typescriptlang.org)
[![Jest](https://img.shields.io/badge/Test-Jest-993366)](https://jestjs.io)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow)](./LICENSE)

---

## Features

| | |
|---|---|
| ⚡ **Quick Add** | Add a reminder in under five seconds — just a message and a time. |
| 🗂️ **Categories** | Organize with Personal, Work, Health, Shopping, and more. |
| 🚦 **Priority Levels** | Flag tasks as Low, Medium, or High priority. |
| 🔔 **Local Notifications** | On-device push notifications — no server needed. |
| 🔍 **Search & Filter** | Find tasks by keyword or filter by status, today, or overdue. |
| 😴 **Snooze** | Postpone a reminder without losing it. |
| 🌙 **Dark Mode** | Minimalist UI that adapts to system theme. |
| 💾 **Offline First** | All data stored locally via AsyncStorage — no account required. |

## Project Structure

```
├── src/
│   ├── components/       # UI components (reminder cards, modals, pickers)
│   ├── hooks/            # Custom React hooks (useReminders, useTheme)
│   ├── lib/              # Core logic (store, helpers, types)
│   └── __tests__/        # Jest test suites
├── app.py                # Flask backend (optional local API server)
├── data/                 # JSON data store for the Flask backend
├── templates/            # Jinja templates (web preview)
├── static/               # Static assets (CSS, JS)
├── app.config.js         # Expo configuration
├── eas.json              # EAS Build profiles
└── package.json
```

## Releases

You can download the latest Android APK from the [Releases](https://github.com/SK-R-E-Z-A/Reminderapp/releases) page.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) ≥ 18
- [Expo Go](https://expo.dev/go) (for physical device testing)
- *(Optional)* [Python 3.8+](https://www.python.org/downloads/) and `flask` — to run the backend

### 1 — Install & Run the Mobile App

```bash
git clone https://github.com/SK-R-E-Z-A/Reminderapp.git
cd Reminderapp
npm install
npm start
```

Then press a key in the terminal:

| Key | Target |
|-----|--------|
| `w` | Web browser |
| `a` | Android device / emulator |
| `i` | iOS simulator (macOS only) |

### 2 — Run the Flask Backend *(optional)*

```bash
pip install flask
python app.py
```

The API runs on `http://localhost:5000`. See the endpoints below.

### 3 — Run the Test Suite

```bash
npm test            # Jest
npm run typecheck   # TypeScript
```

## API Endpoints (Flask)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/reminders` | List all reminders |
| `POST` | `/api/reminders` | Create a new reminder |
| `PUT` | `/api/reminders/:id` | Update a reminder |
| `DELETE` | `/api/reminders/:id` | Delete a reminder |

Data persists to `data/reminders.json`.

## Tech Stack

| Layer | Technology |
|-------|------------|
| UI | React Native + Expo (v57) |
| Language | TypeScript |
| State | Custom hooks (`useReminders`, `useTheme`) |
| Persistence | `@react-native-async-storage/async-storage` |
| Notifications | `expo-notifications` |
| Testing | Jest + React Native Testing Library |
| Backend | Flask (Python) |

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

## License

[MIT](./LICENSE)
