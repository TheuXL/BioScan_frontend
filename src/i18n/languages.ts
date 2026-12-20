export const APP_LANGUAGES = ['en', 'zh', 'hi', 'es', 'fr', 'ar', 'bn', 'pt', 'ru', 'ur', 'id', 'de', 'ja'] as const;

export type AppLanguage = (typeof APP_LANGUAGES)[number];

export interface LanguageOption {
  code: AppLanguage;
  nativeName: string;
  locale: string;
  dir: 'ltr' | 'rtl';
  speakers: number;
  mostNative?: boolean;
}

export const DEFAULT_LANGUAGE: AppLanguage = 'pt';

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', nativeName: 'English', locale: 'en-US', dir: 'ltr', speakers: 1_460_000_000 },
  { code: 'zh', nativeName: '中文', locale: 'zh-CN', dir: 'ltr', speakers: 1_100_000_000, mostNative: true },
  { code: 'hi', nativeName: 'हिन्दी', locale: 'hi-IN', dir: 'ltr', speakers: 610_000_000 },
  { code: 'es', nativeName: 'Español', locale: 'es-ES', dir: 'ltr', speakers: 559_500_000 },
  { code: 'fr', nativeName: 'Français', locale: 'fr-FR', dir: 'ltr', speakers: 310_000_000 },
  { code: 'ar', nativeName: 'العربية', locale: 'ar', dir: 'rtl', speakers: 274_000_000 },
  { code: 'bn', nativeName: 'বাংলা', locale: 'bn-BD', dir: 'ltr', speakers: 273_000_000 },
  { code: 'pt', nativeName: 'Português', locale: 'pt-BR', dir: 'ltr', speakers: 264_000_000 },
  { code: 'ru', nativeName: 'Русский', locale: 'ru-RU', dir: 'ltr', speakers: 255_400_000 },
  { code: 'ur', nativeName: 'اردو', locale: 'ur-PK', dir: 'rtl', speakers: 232_000_000 },
  { code: 'id', nativeName: 'Bahasa Indonesia', locale: 'id-ID', dir: 'ltr', speakers: 199_000_000 },
  { code: 'de', nativeName: 'Deutsch', locale: 'de-DE', dir: 'ltr', speakers: 134_600_000 },
  { code: 'ja', nativeName: '日本語', locale: 'ja-JP', dir: 'ltr', speakers: 125_400_000 },
];

const OPTIONS_BY_CODE = Object.fromEntries(
  LANGUAGE_OPTIONS.map((option) => [option.code, option]),
) as Record<AppLanguage, LanguageOption>;

export function isAppLanguage(value: unknown): value is AppLanguage {
  return typeof value === 'string' && (APP_LANGUAGES as readonly string[]).includes(value);
}

export function getLanguageOption(code: AppLanguage): LanguageOption {
  return OPTIONS_BY_CODE[code];
}
