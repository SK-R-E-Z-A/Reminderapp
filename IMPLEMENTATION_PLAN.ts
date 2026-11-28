export interface ImplementationPhase {
  name: string;
  duration: string;
  tasks: Task[];
}

export interface Task {
  id: string;
  name: string;
  description: string;
  files: string[];
  dependencies: string[];
  estimatedHours: number;
  status: 'pending' | 'in_progress' | 'done' | 'blocked';
}

export const IMPLEMENTATION_PLAN: ImplementationPhase[] = [
  {
    name: 'Phase 1: Quick Wins (Week 1-2)',
    duration: 'Week 1-2',
    tasks: [
      {
        id: 'p1.1',
        name: 'Smart Reminder Sorting',
        description: 'Sort by completion status, then time, then creation date',
        files: ['src/hooks/useReminders.tsx'],
        dependencies: [],
        estimatedHours: 1,
        status: 'pending',
      },
      {
        id: 'p1.2',
        name: 'Search & Filter',
        description: 'Add search bar and filter tabs (All, Today, Overdue, Completed)',
        files: ['src/index.tsx', 'src/components/SearchBar.tsx', 'src/components/FilterTabs.tsx'],
        dependencies: [],
        estimatedHours: 3,
        status: 'pending',
      },
      {
        id: 'p1.3',
        name: 'Dark Mode System Preference',
        description: 'Auto-detect system theme on first launch',
        files: ['src/hooks/use-theme.ts'],
        dependencies: [],
        estimatedHours: 1,
        status: 'pending',
      },
      {
        id: 'p1.4',
        name: 'Improved Empty States',
        description: 'Context-aware empty states with different messages',
        files: ['src/index.tsx', 'src/components/EmptyState.tsx'],
        dependencies: [],
        estimatedHours: 2,
        status: 'pending',
      },
      {
        id: 'p1.5',
        name: 'Better Input UX',
        description: 'Focus management, keyboard dismissal, clear buttons',
        files: ['src/index.tsx'],
        dependencies: [],
        estimatedHours: 1,
        status: 'pending',
      },
    ],
  },
  {
    name: 'Phase 2: UX Enhancements (Week 3-4)',
    duration: 'Week 3-4',
    tasks: [
      {
        id: 'p2.1',
        name: 'Progressive Disclosure Onboarding',
        description: 'Multi-step onboarding flow with feature introduction',
        files: ['src/components/OnboardingFlow.tsx', 'src/index.tsx'],
        dependencies: ['p1.2'],
        estimatedHours: 4,
        status: 'pending',
      },
      {
        id: 'p2.2',
        name: 'Permission Priming',
        description: 'Request notifications after first reminder creation',
        files: ['src/hooks/useReminders.tsx', 'src/components/PermissionPrompt.tsx'],
        dependencies: [],
        estimatedHours: 2,
        status: 'pending',
      },
      {
        id: 'p2.3',
        name: 'Enhanced Notifications',
        description: 'Rich notifications with actions (Complete, Snooze)',
        files: ['src/hooks/useReminders.tsx', 'src/lib/notifications.ts'],
        dependencies: [],
        estimatedHours: 3,
        status: 'pending',
      },
      {
        id: 'p2.4',
        name: 'Home Screen Widget (Android)',
        description: 'Glanceable widget showing next 3 reminders',
        files: ['android/app/src/main/widget/', 'android/app/src/main/res/xml/'],
        dependencies: [],
        estimatedHours: 6,
        status: 'pending',
      },
      {
        id: 'p2.5',
        name: 'Siri Shortcuts Integration',
        description: 'App Intents for natural language reminder creation',
        files: ['ios/ReminderApp/Shortcuts/', 'src/lib/shortcuts.ts'],
        dependencies: [],
        estimatedHours: 4,
        status: 'pending',
      },
    ],
  },
  {
    name: 'Phase 3: Architecture (Week 5-6)',
    duration: 'Week 5-6',
    tasks: [
      {
        id: 'p3.1',
        name: 'WatermelonDB Integration',
        description: 'Offline-first database with lazy loading',
        files: ['src/lib/database/', 'src/hooks/useReminders.tsx'],
        dependencies: [],
        estimatedHours: 8,
        status: 'pending',
      },
      {
        id: 'p3.2',
        name: 'State Management Upgrade (Zustand)',
        description: 'Replace Context with Zustand for better performance',
        files: ['src/stores/', 'src/hooks/useReminders.tsx'],
        dependencies: ['p3.1'],
        estimatedHours: 4,
        status: 'pending',
      },
      {
        id: 'p3.3',
        name: 'Clean Architecture Restructure',
        description: 'Feature-based folder structure',
        files: ['src/features/', 'src/shared/', 'src/core/'],
        dependencies: ['p3.1'],
        estimatedHours: 6,
        status: 'pending',
      },
      {
        id: 'p3.4',
        name: 'CI/CD Pipeline Setup',
        description: 'EAS Build, automated tests, visual regression',
        files: ['.github/workflows/', 'eas.json'],
        dependencies: [],
        estimatedHours: 4,
        status: 'pending',
      },
      {
        id: 'p3.5',
        name: 'Feature Flags System',
        description: 'Remote config for gradual rollouts',
        files: ['src/lib/featureFlags.ts', 'src/hooks/useFeatureFlags.ts'],
        dependencies: [],
        estimatedHours: 2,
        status: 'pending',
      },
    ],
  },
  {
    name: 'Phase 4: Advanced Features (Month 2+)',
    duration: 'Month 2+',
    tasks: [
      {
        id: 'p4.1',
        name: 'Streak Tracking & Gamification',
        description: 'Consecutive day streaks with badges',
        files: ['src/hooks/useStreaks.ts', 'src/components/StreakDisplay.tsx'],
        dependencies: ['p3.1'],
        estimatedHours: 4,
        status: 'pending',
      },
      {
        id: 'p4.2',
        name: 'Collaborative Sharing',
        description: 'Share reminder lists with other users',
        files: ['src/features/sharing/', 'src/lib/sync.ts'],
        dependencies: ['p3.1'],
        estimatedHours: 8,
        status: 'pending',
      },
      {
        id: 'p4.3',
        name: 'Cloud Backup',
        description: 'Auto-backup to cloud storage',
        files: ['src/lib/backup.ts'],
        dependencies: ['p3.1'],
        estimatedHours: 3,
        status: 'pending',
      },
      {
        id: 'p4.4',
        name: 'AI-Powered Suggestions',
        description: 'Smart reminders based on patterns',
        files: ['src/lib/aiSuggestions.ts'],
        dependencies: ['p4.1'],
        estimatedHours: 6,
        status: 'pending',
      },
      {
        id: 'p4.5',
        name: 'Location-Based Reminders',
        description: 'Geofence triggers for reminders',
        files: ['src/lib/geofencing.ts'],
        dependencies: [],
        estimatedHours: 6,
        status: 'pending',
      },
      {
        id: 'p4.6',
        name: 'Analytics Dashboard',
        description: 'Completion rates, patterns, insights',
        files: ['src/components/AnalyticsDashboard.tsx'],
        dependencies: ['p4.1'],
        estimatedHours: 4,
        status: 'pending',
      },
    ],
  },
];

export function getTotalHours(): number {
  return IMPLEMENTATION_PLAN.flatMap(p => p.tasks).reduce((sum, t) => sum + t.estimatedHours, 0);
}

export function getPhaseHours(phaseIndex: number): number {
  return IMPLEMENTATION_PLAN[phaseIndex].tasks.reduce((sum, t) => sum + t.estimatedHours, 0);
}

console.log('Total estimated hours:', getTotalHours());
IMPLEMENTATION_PLAN.forEach((phase, i) => {
  console.log(`${phase.name}: ${getPhaseHours(i)}h`);
});