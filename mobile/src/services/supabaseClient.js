import 'react-native-url-polyfill/auto';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const supabaseConfigured = Boolean(
  url && url.startsWith('https://') && !url.includes('YOUR-PROJECT') &&
  publishableKey && !publishableKey.includes('YOUR-')
);

export const supabase = supabaseConfigured
  ? createClient(url, publishableKey, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;

const recoveryStorageKey = supabaseConfigured
  ? `plantpulse-recovery-${new URL(url).hostname}`
  : null;
let recoverySession = null;

// Keep the PKCE verifier across app restarts and the recovery session in memory.
// The regular Supabase client can never restore this session as a login.
export const recoveryAuth = supabaseConfigured
  ? createClient(url, publishableKey, {
      auth: {
        storageKey: recoveryStorageKey,
        storage: {
          getItem: (key) => key === recoveryStorageKey ? recoverySession : AsyncStorage.getItem(key),
          setItem: (key, value) => {
            if (key === recoveryStorageKey) recoverySession = value;
            else return AsyncStorage.setItem(key, value);
          },
          removeItem: (key) => {
            if (key === recoveryStorageKey) recoverySession = null;
            else return AsyncStorage.removeItem(key);
          },
        },
        flowType: 'pkce',
        persistSession: true,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    }).auth
  : null;

export async function discardRecoverySession() {
  try {
    await recoveryAuth.signOut({ scope: 'local' });
  } catch {
    // The app can still discard the temporary session if it is offline.
  } finally {
    recoverySession = null;
  }
}

// Keep the login session fresh while the app is in the foreground.
if (supabase) {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
