import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

export type Provider = 'google' | 'apple' | 'meta' | 'x';
export type LoginMethod = 'email' | Provider;

export type StoredToken = {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: number;
  scope?: string;
};

export type Session = {
  method: LoginMethod;
  email?: string;
  name?: string;
  appleUser?: string;
  tokens: Partial<Record<Exclude<Provider, 'apple'>, StoredToken>>;
  connections: { meta: boolean; x: boolean };
  savedAt: number;
};

const key = 'fishinsea.session.v1';

async function secureAvailable() {
  return Platform.OS !== 'web' && (await SecureStore.isAvailableAsync());
}

export async function loadSession(): Promise<Session | null> {
  try {
    const raw = (await secureAvailable())
      ? await SecureStore.getItemAsync(key)
      : typeof localStorage !== 'undefined'
        ? localStorage.getItem(key)
        : null;
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

export async function saveSession(session: Session) {
  const raw = JSON.stringify(session);
  try {
    if (await secureAvailable()) {
      await SecureStore.setItemAsync(key, raw, { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY });
    } else if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, raw);
    }
  } catch {
    // The user stays signed in for this launch; they will sign in again after a restart.
  }
}

export async function clearSession() {
  try {
    if (await secureAvailable()) {
      await SecureStore.deleteItemAsync(key);
    } else if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(key);
    }
  } catch {
    // Nothing else to clear.
  }
}

export function isExpired(token: StoredToken | undefined, skewMs = 60_000) {
  if (!token) {
    return true;
  }
  return token.expiresAt !== undefined && token.expiresAt - skewMs <= Date.now();
}
