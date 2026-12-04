import {clearSession} from '@/src/api/session';
import {resetTo} from '@/src/navigation/navigationRef';

export default async function logout() {
  await clearSession();
  resetTo('Login');
}
