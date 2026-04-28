import Link from 'next/link';

import { CaseDashboard } from '@/components/cases/case-dashboard';
import { defaultLocale, isSupportedLocale, type AppLocale } from '@/lib/i18n/config';
import { getMessages } from '@/lib/i18n/messages';
import { createCaseRepository } from '@/lib/storage/repository-factory';

type HomePageProps = {
  params: Promise<{
    locale: AppLocale;
  }>;
};

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  const resolvedLocale = isSupportedLocale(locale) ? locale : defaultLocale;
  const messages = getMessages(resolvedLocale);
  const repository = createCaseRepository();
  const cases = await repository.list();

  return (
    <section className="space-y-8">
      <div className="space-y-4">
        <p className="text-sm font-medium uppercase tracking-wide text-blue-700">{messages.home.kicker}</p>
        <h1 className="text-4xl font-semibold tracking-tight text-slate-950">{messages.home.title}</h1>
        <p className="max-w-3xl text-lg text-slate-600">{messages.home.description}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {messages.home.highlights.map((highlight) => (
          <article key={highlight.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-slate-900">{highlight.title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{highlight.description}</p>
          </article>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <Link className="rounded-full bg-brand px-5 py-3 text-sm font-medium text-brand-foreground" href={`/${resolvedLocale}/cases/new`}>
          {messages.actions.startNewCase}
        </Link>
        <Link className="rounded-full border border-slate-300 px-5 py-3 text-sm font-medium text-slate-700" href={`/${resolvedLocale}`}>
          {messages.actions.previewFlow}
        </Link>
      </div>

      <CaseDashboard cases={cases} locale={resolvedLocale} />
    </section>
  );
}
