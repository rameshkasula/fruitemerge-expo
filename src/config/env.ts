/**
 * Typed access to public runtime environment variables (`EXPO_PUBLIC_*`).
 * Expo automatically loads `.env` at bundle time and inlines `EXPO_PUBLIC_*`.
 */
export const ENV = {
  appEnv: process.env.EXPO_PUBLIC_APP_ENV || 'development',
  storagePrefix: process.env.EXPO_PUBLIC_STORAGE_PREFIX || '@fruit_merge',
  apiUrl: process.env.EXPO_PUBLIC_API_URL || '',
  analyticsKey: process.env.EXPO_PUBLIC_ANALYTICS_KEY || '',
} as const;
