/**
 * Feature flags for gradual rollouts and A/B testing
 * In production, these would be fetched from a remote config service
 */

export interface FeatureFlags {
  smartSorting: boolean;
  searchAndFilter: boolean;
  systemTheme: boolean;
  enhancedOnboarding: boolean;
  streaks: boolean;
  aiSuggestions: boolean;
  collaboration: boolean;
  cloudBackup: boolean;
}

const DEFAULT_FLAGS: FeatureFlags = {
  smartSorting: true,
  searchAndFilter: true,
  systemTheme: true,
  enhancedOnboarding: false,
  streaks: false,
  aiSuggestions: false,
  collaboration: false,
  cloudBackup: false,
};

const FLAGS_STORAGE_KEY = '@reminderapp:feature_flags';

let currentFlags: FeatureFlags = { ...DEFAULT_FLAGS };

/**
 * Get the current value of a feature flag
 */
export function isFeatureEnabled(feature: keyof FeatureFlags): boolean {
  return currentFlags[feature] ?? false;
}

/**
 * Get all feature flags
 */
export function getAllFlags(): FeatureFlags {
  return { ...currentFlags };
}

/**
 * Set a feature flag (useful for testing and internal builds)
 */
export function setFeatureFlag(feature: keyof FeatureFlags, enabled: boolean): void {
  currentFlags[feature] = enabled;
  saveFlags();
}

/**
 * Load flags from storage (async initialization)
 */
export async function loadFlags(): Promise<FeatureFlags> {
  // In a real app, fetch from remote config service
  // For now, use defaults with optional local overrides
  currentFlags = { ...DEFAULT_FLAGS };
  return currentFlags;
}

/**
 * Reset all flags to defaults
 */
export function resetFlags(): void {
  currentFlags = { ...DEFAULT_FLAGS };
  saveFlags();
}

function saveFlags(): void {
  // Persistence handled by AsyncStorage in production
  // For now, flags live in memory
}
