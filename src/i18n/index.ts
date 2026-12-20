import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import {
  APP_LANGUAGES,
  DEFAULT_LANGUAGE,
  getLanguageOption,
  isAppLanguage,
  type AppLanguage,
} from './languages';

type Messages = Record<string, unknown>;

const STORAGE_KEY = 'bioscan.language';

const bundled = import.meta.glob<Messages>('./locales/pt.json', { eager: true, import: 'default' });
const loaders = import.meta.glob<Messages>(['./locales/*.json', '!./locales/pt.json'], {
  import: 'default',
});

function detectLanguage(): AppLanguage {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (isAppLanguage(stored)) return stored;
  for (const tag of navigator.languages ?? []) {
    const base = tag.split('-')[0].toLowerCase();
    if (isAppLanguage(base)) return base;
  }
  return DEFAULT_LANGUAGE;
}

async function applyLanguage(language: AppLanguage): Promise<void> {
  if (!i18n.hasResourceBundle(language, 'translation')) {
    const load = loaders[`./locales/${language}.json`];
    if (load) i18n.addResourceBundle(language, 'translation', await load());
  }
  await i18n.changeLanguage(language);
  const option = getLanguageOption(language);
  document.documentElement.lang = option.locale;
  document.documentElement.dir = option.dir;
}

export function currentLanguage(): AppLanguage {
  return isAppLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE;
}

export function formatLocale(): string {
  return `${getLanguageOption(currentLanguage()).locale}-u-nu-latn`;
}

export async function setLanguage(language: AppLanguage): Promise<void> {
  await applyLanguage(language);
  localStorage.setItem(STORAGE_KEY, language);
}

export async function initI18n(): Promise<void> {
  await i18n.use(initReactI18next).init({
    resources: { [DEFAULT_LANGUAGE]: { translation: bundled['./locales/pt.json'] } },
    lng: DEFAULT_LANGUAGE,
    fallbackLng: DEFAULT_LANGUAGE,
    supportedLngs: [...APP_LANGUAGES],
    interpolation: { escapeValue: false },
  });
  await applyLanguage(detectLanguage());
}

export { i18n };
