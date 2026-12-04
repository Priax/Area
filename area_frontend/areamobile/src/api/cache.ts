import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFIX = 'cache:';

export type CacheEntry<T> = {
  savedAt: number;
  data: T;
};

export async function readCache<T>(key: string): Promise<CacheEntry<T> | null> {
  const raw = await AsyncStorage.getItem(PREFIX + key);
  if (raw === null) {
    return null;
  }
  try {
    return JSON.parse(raw) as CacheEntry<T>;
  } catch {
    return null;
  }
}

export async function writeCache<T>(key: string, data: T) {
  const entry: CacheEntry<T> = {savedAt: Date.now(), data};
  await AsyncStorage.setItem(PREFIX + key, JSON.stringify(entry));
}

export async function clearCache() {
  const keys = await AsyncStorage.getAllKeys();
  await AsyncStorage.removeMany(keys.filter(k => k.startsWith(PREFIX)));
}
