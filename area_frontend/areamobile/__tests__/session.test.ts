import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  clearSession,
  getSession,
  isTokenExpired,
  restoreSession,
  saveSession,
} from '@/src/api/session';

function jwt(payload: object) {
  const encode = (o: object) => btoa(JSON.stringify(o)).replace(/[=]+$/, '');
  return `${encode({alg: 'HS256'})}.${encode(payload)}.signature`;
}

const session = {userId: '42', token: 'tok', email: 'a@b.c'};

describe('isTokenExpired', () => {
  const now = 1_700_000_000_000;

  it('détecte un token expiré', () => {
    expect(isTokenExpired(jwt({exp: now / 1000 - 1}), now)).toBe(true);
  });

  it('accepte un token encore valide', () => {
    expect(isTokenExpired(jwt({exp: now / 1000 + 60}), now)).toBe(false);
  });

  it("laisse le serveur décider si le token n'est pas un JWT lisible", () => {
    expect(isTokenExpired('pas-un-jwt', now)).toBe(false);
    expect(isTokenExpired('a.%%%.c', now)).toBe(false);
  });
});

describe('session', () => {
  it('sans « se souvenir de moi », rien ne survit au redémarrage', async () => {
    await saveSession(session, false);
    expect(getSession()).toEqual(session);
    await clearSession();
    await saveSession(session, false);
    expect(await restoreSession()).toBeNull();
  });

  it('avec « se souvenir de moi », la session est restaurée', async () => {
    await saveSession(session, true);
    expect(await restoreSession()).toEqual(session);
  });

  it('efface les anciennes clés où le token était en clair', async () => {
    await AsyncStorage.setItem('userToken', 'ancien');
    await restoreSession();
    expect(await AsyncStorage.getItem('userToken')).toBeNull();
  });

  it('ne restaure pas un token expiré', async () => {
    await saveSession({...session, token: jwt({exp: 1})}, true);
    expect(await restoreSession()).toBeNull();
  });
});
