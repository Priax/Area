import {useCallback, useState} from 'react';
import {ApiError, toApiError} from '@/src/api/client';

export function useAction() {
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const run = useCallback(
    async (action: () => Promise<unknown>): Promise<boolean> => {
      setRunning(true);
      setError(null);
      try {
        await action();
        return true;
      } catch (e) {
        const apiError = toApiError(e);
        if (apiError.kind !== 'unauthorized') {
          setError(apiError);
        }
        return false;
      } finally {
        setRunning(false);
      }
    },
    [],
  );

  return {run, running, error, clearError: () => setError(null)};
}
