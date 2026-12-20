import type { ReportLanguage } from '../layers/types';

export interface ReportLanguageOption {
  code: ReportLanguage;
  name: string;
  nativeName: string;
  speakers: string;
}

export const DEFAULT_REPORT_LANGUAGE: ReportLanguage = 'pt';

export const REPORT_LANGUAGE_OPTIONS: ReportLanguageOption[] = [
  { code: 'en', name: 'Inglês', nativeName: 'English', speakers: '~1,46 bilhão' },
  {
    code: 'zh',
    name: 'Chinês mandarim',
    nativeName: '中文',
    speakers: '~1,1 bilhão (maior número de falantes nativos)',
  },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', speakers: '~610 milhões' },
  { code: 'es', name: 'Espanhol', nativeName: 'Español', speakers: '~559,5 milhões' },
  { code: 'fr', name: 'Francês', nativeName: 'Français', speakers: '~310 milhões' },
  { code: 'ar', name: 'Árabe padrão moderno', nativeName: 'العربية', speakers: '~274 milhões' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', speakers: '~273 milhões' },
  { code: 'pt', name: 'Português', nativeName: 'Português', speakers: '~264 milhões' },
  { code: 'ru', name: 'Russo', nativeName: 'Русский', speakers: '~255,4 milhões' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', speakers: '~232 milhões' },
  { code: 'id', name: 'Indonésio', nativeName: 'Bahasa Indonesia', speakers: '~199 milhões' },
  { code: 'de', name: 'Alemão', nativeName: 'Deutsch', speakers: '~134,6 milhões' },
  { code: 'ja', name: 'Japonês', nativeName: '日本語', speakers: '~125,4 milhões' },
];
