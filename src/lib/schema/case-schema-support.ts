export const supportedDocumentLanguages = ['zh-TW', 'en', 'ja'] as const;

export type SupportedDocumentLanguage = (typeof supportedDocumentLanguages)[number];

export function isSupportedDocumentLanguage(value: string): value is SupportedDocumentLanguage {
  return supportedDocumentLanguages.includes(value as SupportedDocumentLanguage);
}
