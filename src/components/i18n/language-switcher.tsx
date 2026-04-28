'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { localeLabels, supportedLocales, type AppLocale } from '@/lib/i18n/config';

type LanguageSwitcherProps = {
  currentLocale: AppLocale;
};

export function LanguageSwitcher({ currentLocale }: LanguageSwitcherProps) {
  const pathname = usePathname();
  const restOfPath = (pathname ?? '').replace(/^\/(en|ja|zh-TW)/, '');

  return (
    <div className="flex flex-wrap gap-2" aria-label="Language switcher">
      {supportedLocales.map((locale) => {
        const href = `/${locale}${restOfPath || ''}`;
        const isActive = locale === currentLocale;

        return (
          <Link
            key={locale}
            className={`rounded-full px-3 py-1 text-sm ${
              isActive ? 'bg-slate-900 text-white' : 'border border-slate-300 bg-white text-slate-700'
            }`}
            href={href}
          >
            {localeLabels[locale]}
          </Link>
        );
      })}
    </div>
  );
}
