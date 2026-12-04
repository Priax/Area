import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';
import en from './traduction/en.json';
import fr from './traduction/fr.json';

const resources = {
  en: {translation: en},
  fr: {translation: fr},
};

type Language = keyof typeof resources;

export function deviceLanguage(): Language {
  const locale = Intl.DateTimeFormat().resolvedOptions().locale ?? '';
  const language = locale.split('-')[0];
  return language in resources ? (language as Language) : 'en';
}

i18n.use(initReactI18next).init({
  resources,
  lng: deviceLanguage(),
  fallbackLng: 'en',
  interpolation: {escapeValue: false},
  react: {useSuspense: false},
});

export default i18n;
