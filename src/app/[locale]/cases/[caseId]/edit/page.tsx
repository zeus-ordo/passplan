import { notFound } from 'next/navigation';

import { CaseEditor } from '@/components/forms/case-editor';
import { defaultLocale, isSupportedLocale, type AppLocale } from '@/lib/i18n/config';
import { getMessages } from '@/lib/i18n/messages';
import { FileCaseRepository } from '@/lib/storage/file-case-repository';

type EditCasePageProps = {
  params: Promise<{
    locale: AppLocale;
    caseId: string;
  }>;
};

export default async function EditCasePage({ params }: EditCasePageProps) {
  const { locale, caseId } = await params;
  const resolvedLocale = isSupportedLocale(locale) ? locale : defaultLocale;
  const repository = new FileCaseRepository();
  const currentCase = await repository.getById(caseId);

  if (!currentCase) {
    notFound();
  }

  const messages = getMessages(resolvedLocale);

  return <CaseEditor initialCase={currentCase} labels={messages.editor} locale={resolvedLocale} />;
}
