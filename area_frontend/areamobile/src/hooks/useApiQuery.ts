import {useCallback, useEffect, useRef, useSyncExternalStore} from 'react';
import {AppState} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import type {ApiError} from '@/src/api/client';
import {getSession} from '@/src/api/session';
import {
  fetchQuery,
  getSnapshot,
  isStale,
  markStale,
  subscribe,
} from '@/src/api/queryStore';

export type ApiQuery<T> = {
  data: T | undefined;
  loading: boolean;
  error: ApiError | null;
  cachedAt: number | null;
  refresh: () => Promise<void>;
};

const fullKeyOf = (key: string) => `${getSession()?.userId ?? 'anon'}:${key}`;

export function invalidateQuery(key: string) {
  markStale(fullKeyOf(key));
}

export function useApiQuery<T>(
  key: string,
  fetcher: () => Promise<T>,
): ApiQuery<T> {
  const fullKey = fullKeyOf(key);
  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  const state = useSyncExternalStore(
    useCallback(listener => subscribe(fullKey, listener), [fullKey]),
    () => getSnapshot<T>(fullKey),
  );

  const refresh = useCallback(
    () => fetchQuery(fullKey, () => fetcherRef.current()),
    [fullKey],
  );

  useFocusEffect(
    useCallback(() => {
      if (isStale(fullKey)) {
        refresh();
      }
      const subscription = AppState.addEventListener('change', appState => {
        if (appState === 'active') {
          refresh();
        }
      });
      return () => subscription.remove();
    }, [fullKey, refresh]),
  );

  return {
    data: state.data,
    loading: state.loading,
    error: state.error,
    cachedAt: state.cachedAt,
    refresh,
  };
}
