import {ApiError, toApiError} from './client';
import {readCache, writeCache} from './cache';

export type QueryState<T> = {
  data: T | undefined;
  loading: boolean;
  error: ApiError | null;
  cachedAt: number | null;
  fetchedAt: number;
};

type Entry = QueryState<unknown> & {
  promise: Promise<void> | null;
  listeners: Set<() => void>;
};

export const STALE_TIME_MS = 30_000;

const entries = new Map<string, Entry>();

const initial: QueryState<never> = {
  data: undefined,
  loading: true,
  error: null,
  cachedAt: null,
  fetchedAt: 0,
};

function entry(key: string): Entry {
  let found = entries.get(key);
  if (!found) {
    found = {...initial, promise: null, listeners: new Set()};
    entries.set(key, found);
  }
  return found;
}

function update(key: string, patch: Partial<QueryState<unknown>>) {
  const current = entry(key);
  Object.assign(current, patch);
  snapshots.set(key, {
    data: current.data,
    loading: current.loading,
    error: current.error,
    cachedAt: current.cachedAt,
    fetchedAt: current.fetchedAt,
  });
  current.listeners.forEach(listener => listener());
}

const snapshots = new Map<string, QueryState<unknown>>();

export function getSnapshot<T>(key: string): QueryState<T> {
  return (snapshots.get(key) ?? initial) as QueryState<T>;
}

export function subscribe(key: string, listener: () => void) {
  const current = entry(key);
  current.listeners.add(listener);
  return () => {
    current.listeners.delete(listener);
  };
}

export function isStale(key: string, now = Date.now()) {
  const current = entries.get(key);
  return (
    !current ||
    current.error !== null ||
    now - current.fetchedAt > STALE_TIME_MS
  );
}

export function fetchQuery<T>(
  key: string,
  fetcher: () => Promise<T>,
): Promise<void> {
  const current = entry(key);
  if (current.promise) {
    return current.promise;
  }
  update(key, {loading: true, error: null});
  current.promise = (async () => {
    try {
      const data = await fetcher();
      update(key, {data, cachedAt: null, error: null, fetchedAt: Date.now()});
      await writeCache(key, data).catch(() => undefined);
    } catch (e) {
      const error = toApiError(e);
      if (error.kind === 'network' || error.kind === 'timeout') {
        if (current.data !== undefined) {
          update(key, {cachedAt: current.cachedAt ?? current.fetchedAt});
        } else {
          const cached = await readCache<T>(key).catch(() => null);
          if (cached) {
            update(key, {data: cached.data, cachedAt: cached.savedAt});
          }
        }
      }
      update(key, {error});
    } finally {
      current.promise = null;
      update(key, {loading: false});
    }
  })();
  return current.promise;
}

export function markStale(key: string) {
  const current = entries.get(key);
  if (current) {
    current.fetchedAt = 0;
  }
}

export function clearQueries() {
  entries.clear();
  snapshots.clear();
}
