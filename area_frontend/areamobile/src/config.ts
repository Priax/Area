import {Platform} from 'react-native';

const devDefault =
  Platform.OS === 'android' ? 'http://10.0.2.2:8080' : 'http://localhost:8080';

if (!__DEV__ && !process.env.API_URL) {
  console.warn('API_URL absente du build: l’appli vise ' + devDefault);
}

export const API_URL = (process.env.API_URL || devDefault).replace(/\/+$/, '');

export const REQUEST_TIMEOUT_MS = 10_000;
