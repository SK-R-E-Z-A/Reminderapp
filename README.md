# ReminderApp

Two reminder apps in one project:
- **Flask web**: vanilla JS, no framework
- **React Native (Expo 57)**: TypeScript + React Native + expo-notifications

---

## Flask Web Version

A local reminder / notes / task tracker with no auth, no framework on the client.

### Run

Requires Python 3 with Flask (`py -3 -m pip install flask`).

```bat
py -3 app.py
```

Open http://127.0.0.1:5000 (use `--port 5057` to run elsewhere).

Data lives in `data/reminders.json`, next to the app. It is created and seeded with 5 sample reminders on first run, and written on every mutation (atomic replace). A corrupt file is backed up as `reminders.json.corrupt-<timestamp>` and the store re-seeds.

### Features

- Add / edit / delete / complete reminders: title, notes, category, priority (low/medium/high), due date+time, remind-at time
- Filters: status (all/open/completed), category, free-text search, due (overdue / today / upcoming)
- Sort by due date, priority, or newest
- Due badges: overdue red, today amber, upcoming neutral
- Dark mode toggle (persisted in the browser)
- Browser Notification API: a 30-second timer fires a notification when `remindAt` passes for open items; falls back to an in-page toast if permission is denied
- Stats bar: total / open / done / overdue
- Keyboard shortcut: `/` focuses the search box
- "Clear completed" bulk action
- Empty-state view when nothing matches

### API reference

| Method | Path | Notes |
|---|---|---|
| `GET` | `/api/reminders` | Filters: `?status=open\|completed\|all` (default all), `?category=X` (case-insensitive), `?q=text` (searches title+notes), `?due=overdue\|today\|upcoming` |
| `POST` | `/api/reminders` | Body: `{title (required), notes, category, priority, due, remindAt}`. ISO datetimes or `null`. Returns the created record (201) |
| `PATCH` | `/api/reminders/<id>` | Partial update of any field. `completed: true` stamps `completedAt`, `false` clears it |
| `DELETE` | `/api/reminders/<id>` | 204 on success, 404 if unknown |
| `DELETE` | `/api/reminders/completed` | Bulk-deletes every completed reminder; returns `{deleted: n}` |

Errors return `{"error": ...}` with a 400/404 status.

---

## React Native Version (Expo 57)

Reminders app with native push notifications and a modern UI.

### Run

Requires Node.js and Expo CLI. First install dependencies:

```bash
npm install
```

Start the app:

```bash
npm start       # mobile — scan the QR code with the Expo Go app (Android) or iOS client
npm run web     # web — opens http://localhost:8081
```

### Features

- Add / edit / delete / complete reminders
- Select frequency: once / daily / weekly / monthly / yearly
- Priority levels: low (gray), normal (blue), high (red)
- Next-up card at top of list showing the next uncompleted reminder
- Dark mode toggle
- Notification permission onboarding banner on app load
- Scheduled local notifications via expo-notifications (mobile)
- Search and filter reminders
- Animations: staggered list entrance, modal pop-in, success feedback
- Empty state with floating animation

### Project structure

```
src/
├── index.tsx          # Main app component
├── hooks/
│   ├── useReminders.tsx   # Reminder CRUD + notification logic
│   └── use-theme.ts      # Theme management
├── components/         # Reusable components
│   ├── themed-text.tsx   # Text with theming
│   ├── themed-view.tsx   # View with theming
│   ├── SearchBar.tsx
│   ├── FilterTabs.tsx
│   └── EmptyState.tsx
├── constants/
│   └── theme.ts         # Theme colors and tokens
├── lib/
│   ├── store.ts          # Async storage helpers
│   ├── helpers.ts        # Helper functions (filter, snooze, edit)
│   └── types.ts          # Type definitions (re-exports from store)
└── __tests__/           # 51 unit tests (6 files)
```

### Tests

Run the full test suite:

```bash
npm test
```

All 51 tests pass (persistence, CRUD, edge cases, validation, timers, workflows, notifications).

---

## Note

The Flask web version (`app.py`, `templates/`, `static/`, `data/`) and the React Native version (`App.js`, `src/`, `package.json`) are entirely separate and share no code.
