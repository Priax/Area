import {ApiError} from '@/src/api/client';
import {writeCache} from '@/src/api/cache';
import {
  clearQueries,
  fetchQuery,
  getSnapshot,
  isStale,
  STALE_TIME_MS,
} from '@/src/api/queryStore';

beforeEach(() => clearQueries());

describe('queryStore', () => {
  it('ne lance qu’une requête quand deux écrans demandent la même clé', async () => {
    const fetcher = jest.fn(async () => 'data');
    await Promise.all([fetchQuery('k', fetcher), fetchQuery('k', fetcher)]);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(getSnapshot<string>('k').data).toBe('data');
  });

  it('considère les données périmées après STALE_TIME_MS', async () => {
    await fetchQuery('k', async () => 1);
    const fetchedAt = getSnapshot('k').fetchedAt;
    expect(isStale('k', fetchedAt + 1)).toBe(false);
    expect(isStale('k', fetchedAt + STALE_TIME_MS + 1)).toBe(true);
  });

  it('hors ligne: reprend la dernière copie sauvegardée', async () => {
    await writeCache('offline', ['ancien']);
    await fetchQuery('offline', async () => {
      throw new ApiError('network', 'down');
    });
    const state = getSnapshot<string[]>('offline');
    expect(state.data).toEqual(['ancien']);
    expect(state.cachedAt).not.toBeNull();
    expect(state.error?.kind).toBe('network');
  });

  it('erreur HTTP: pas de copie hors ligne, l’erreur reste visible', async () => {
    await writeCache('http', ['ancien']);
    await fetchQuery('http', async () => {
      throw new ApiError('http', 'boom', 500);
    });
    expect(getSnapshot('http').data).toBeUndefined();
    expect(getSnapshot('http').error?.status).toBe(500);
  });
});
