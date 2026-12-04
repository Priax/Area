import {ApiError, request, setUnauthorizedHandler} from '@/src/api/client';
import {getSession, saveSession} from '@/src/api/session';
import {API_URL, REQUEST_TIMEOUT_MS} from '@/src/config';

const fetchMock = jest.fn() as jest.MockedFunction<typeof fetch>;
globalThis.fetch = fetchMock;

function respond(status: number, body = '') {
  fetchMock.mockResolvedValueOnce(new Response(body, {status}));
}

beforeEach(async () => {
  fetchMock.mockReset();
  await saveSession({userId: '7', token: 'abc', email: 'x@y.z'}, false);
});

afterEach(() => {
  setUnauthorizedHandler(null);
  jest.useRealTimers();
});

describe('request', () => {
  it('ajoute l’URL de base et les en-têtes de session', async () => {
    respond(200, '{}');
    await request('/users/');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(API_URL + '/users/');
    expect(init?.headers).toMatchObject({
      Authorization: 'Bearer abc',
      UserID: '7',
    });
  });

  it("n'envoie pas de session sur une route publique", async () => {
    respond(200, '{}');
    await request('/auth/login', {method: 'POST', auth: false, body: {a: 1}});
    const init = fetchMock.mock.calls[0][1];
    expect(init?.headers).not.toHaveProperty('Authorization');
    expect(init?.body).toBe('{"a":1}');
  });

  it('401: vide la session et prévient la navigation', async () => {
    const onUnauthorized = jest.fn();
    setUnauthorizedHandler(onUnauthorized);
    respond(401, 'nope');
    await expect(request('/users/')).rejects.toMatchObject({
      kind: 'unauthorized',
    });
    expect(getSession()).toBeNull();
    expect(onUnauthorized).toHaveBeenCalled();
  });

  it('erreur HTTP: garde le message du serveur et le statut', async () => {
    respond(404, 'introuvable');
    await expect(request('/x')).rejects.toEqual(
      new ApiError('http', 'introuvable', 404),
    );
  });

  it('réseau coupé: erreur « network »', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Network request failed'));
    await expect(request('/x')).rejects.toMatchObject({kind: 'network'});
  });

  it('serveur muet: abandon au bout du délai', async () => {
    jest.useFakeTimers();
    fetchMock.mockImplementationOnce(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () =>
            reject(new Error('aborted')),
          );
        }),
    );
    const pending = request('/x');
    jest.advanceTimersByTime(REQUEST_TIMEOUT_MS);
    await expect(pending).rejects.toMatchObject({kind: 'timeout'});
  });
});
