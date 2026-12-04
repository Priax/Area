import {API_URL, REQUEST_TIMEOUT_MS} from '@/src/config';
import {clearSession, getSession} from './session';

export type ApiErrorKind = 'network' | 'timeout' | 'unauthorized' | 'http';

export class ApiError extends Error {
  constructor(
    public kind: ApiErrorKind,
    message: string,
    public status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }
  return new ApiError(
    'http',
    error instanceof Error ? error.message : String(error),
  );
}

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

export type RequestOptions = {
  method?: Method;
  body?: unknown;
  headers?: Record<string, string>;
  auth?: boolean;
};

let onUnauthorized: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

async function expireSession(): Promise<never> {
  await clearSession();
  onUnauthorized?.();
  throw new ApiError('unauthorized', 'Session expirée', 401);
}

export async function request(
  path: string,
  options: RequestOptions = {},
): Promise<Response> {
  const {method = 'GET', body, auth = true} = options;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Client': 'mobile',
    ...options.headers,
  };

  if (auth) {
    const session = getSession();
    if (!session) {
      return expireSession();
    }
    headers.Authorization = `Bearer ${session.token}`;
    headers.UserID = session.userId;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(API_URL + path, {
      method,
      headers,
      body:
        body === undefined || typeof body === 'string'
          ? body
          : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    throw controller.signal.aborted
      ? new ApiError('timeout', 'Le serveur ne répond pas')
      : new ApiError('network', 'Serveur injoignable');
  } finally {
    clearTimeout(timer);
  }

  if (response.status === 401 && auth) {
    return expireSession();
  }
  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new ApiError(
      'http',
      text || `HTTP ${response.status}`,
      response.status,
    );
  }
  return response;
}

export async function requestJson<T>(
  path: string,
  options?: RequestOptions,
): Promise<T> {
  const response = await request(path, options);
  return (await response.json()) as T;
}

export async function requestText(
  path: string,
  options?: RequestOptions,
): Promise<string> {
  const response = await request(path, options);
  return response.text();
}
