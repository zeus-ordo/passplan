export const supportedLocales = ['en', 'ja', 'zh-TW'] as const;

export type AppLocale = (typeof supportedLocales)[number];

export const defaultLocale: AppLocale = 'en';

export function isSupportedLocale(locale: string): locale is AppLocale {
  return supportedLocales.includes(locale as AppLocale);
}

export const localeLabels: Record<AppLocale, string> = {
  en: 'English',
  ja: '日本語',
  'zh-TW': '繁體中文',
};
