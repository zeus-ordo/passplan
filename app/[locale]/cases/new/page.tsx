import { IntakeChatPanel } from '@/components/chat/intake-chat-panel';
import { NewCaseModePicker } from '@/components/cases/new-case-mode-picker';
import { LanguageSwitcher } from '@/components/i18n/language-switcher';
import { defaultLocale, isSupportedLocale, type AppLocale } from '@/lib/i18n/config';
import { getMessages } from '@/lib/i18n/messages';

type NewCasePageProps = {
  params: Promise<{
    locale: AppLocale;
  }>;
};

export default async function NewCasePage({ params }: NewCasePageProps) {
  const { locale } = await params;
  const resolvedLocale = isSupportedLocale(locale) ? locale : defaultLocale;
  const messages = getMessages(resolvedLocale);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold text-slate-950">{messages.caseCreation.title}</h1>
          <p className="max-w-3xl text-slate-600">{messages.caseCreation.chooseMode}</p>
        </div>
        <LanguageSwitcher currentLocale={resolvedLocale} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <NewCaseModePicker locale={resolvedLocale} messages={messages.caseCreation} />
        <IntakeChatPanel promptLabel={messages.caseCreation.businessIdeaPrompt} />
      </div>
    </div>
  );
}
