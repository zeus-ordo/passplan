import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';

import { defaultLocale, isSupportedLocale, type AppLocale } from '@/lib/i18n/config';
import { getMessages } from '@/lib/i18n/messages';

type LocaleLayoutProps = {
  children: ReactNode;
  params: Promise<{
    locale: string;
  }>;
};

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;

  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const messages = getMessages(locale);

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link className="text-lg font-semibold text-slate-900" href={`/${locale}`}>
            {messages.nav.appName}
          </Link>
          <nav className="flex items-center gap-4 text-sm text-slate-600">
            <Link href={`/${locale}`}>{messages.nav.dashboard}</Link>
            <Link href={`/${locale}/cases/new`}>{messages.nav.newCase}</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">{children}</main>
      <footer className="mx-auto max-w-6xl px-6 pb-8 text-sm text-slate-500">
        {messages.app.footer(defaultLocale as AppLocale)}
      </footer>
    </div>
  );
}
