import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Keychain from 'react-native-keychain';
import {clearCache} from './cache';
import {clearQueries} from './queryStore';

export type Session = {
  userId: string;
  token: string;
  email: string;
};

const KEYCHAIN_SERVICE = 'area.session';
const EMAIL_KEY = 'userEmail';
const LEGACY_KEYS = ['userToken', 'userId', 'rememberMe', 'userRole'];

let current: Session | null = null;

export function getSession(): Session | null {
  return current;
}

export async function saveSession(session: Session, remember: boolean) {
  current = session;
  if (!remember) {
    await removeStored();
    return;
  }
  await Keychain.setGenericPassword(session.userId, session.token, {
    service: KEYCHAIN_SERVICE,
  });
  await AsyncStorage.setItem(EMAIL_KEY, session.email);
}

export async function restoreSession(): Promise<Session | null> {
  await AsyncStorage.removeMany(LEGACY_KEYS);
  const stored = await Keychain.getGenericPassword({service: KEYCHAIN_SERVICE});
  if (!stored) {
    return null;
  }
  if (isTokenExpired(stored.password)) {
    await clearSession();
    return null;
  }
  const email = (await AsyncStorage.getItem(EMAIL_KEY)) ?? '';
  current = {userId: stored.username, token: stored.password, email};
  return current;
}

export async function clearSession() {
  current = null;
  clearQueries();
  await removeStored();
  await clearCache();
}

async function removeStored() {
  await Keychain.resetGenericPassword({service: KEYCHAIN_SERVICE});
  await AsyncStorage.removeItem(EMAIL_KEY);
}

export function isTokenExpired(token: string, now = Date.now()): boolean {
  const payload = token.split('.')[1];
  if (!payload) {
    return false;
  }
  try {
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const {exp} = JSON.parse(atob(padded));
    return typeof exp === 'number' && exp * 1000 <= now;
  } catch {
    return false;
  }
}
