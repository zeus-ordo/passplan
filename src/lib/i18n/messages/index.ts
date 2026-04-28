import type { AppLocale } from '../config';
import { enMessages } from './en';
import { jaMessages } from './ja';
import type { MessageCatalog } from './types';
import { zhTWMessages } from './zh-TW';

const messageCatalog: Record<AppLocale, MessageCatalog> = {
  en: enMessages,
  ja: jaMessages,
  'zh-TW': zhTWMessages,
};

export function getMessages(locale: AppLocale): MessageCatalog {
  return messageCatalog[locale];
}
