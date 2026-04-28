'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';

import { supportedDocumentLanguages, type SupportedDocumentLanguage } from '@/lib/schema/case-schema-support';
import type { AppLocale } from '@/lib/i18n/config';
import type { MessageCatalog } from '@/lib/i18n/messages/types';

type NewCaseModePickerProps = {
  locale: AppLocale;
  messages: MessageCatalog['caseCreation'];
};

export function NewCaseModePicker({ locale, messages }: NewCaseModePickerProps) {
  const router = useRouter();
  const [intakeMode, setIntakeMode] = useState<'chat' | 'manual'>('chat');
  const [documentLanguage, setDocumentLanguage] = useState<SupportedDocumentLanguage>('ja');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const payload = useMemo(
    () => ({ locale, intakeMode, documentLanguage }),
    [documentLanguage, intakeMode, locale],
  );

  async function handleCreateCase() {
    setIsSubmitting(true);

    const response = await fetch('/api/cases', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      setIsSubmitting(false);
      throw new Error('Failed to create case.');
    }

    const data = (await response.json()) as { id: string };
    const targetPath = `/${locale}/cases/${data.id}/edit`;
    router.push(targetPath);
    if (typeof window !== 'undefined') {
      window.location.assign(targetPath);
    }
  }

  return (
    <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">{messages.chooseMode}</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <button
            className={`rounded-2xl border p-4 text-left ${
              intakeMode === 'chat' ? 'border-blue-600 bg-blue-50' : 'border-slate-200'
            }`}
            onClick={() => setIntakeMode('chat')}
            type="button"
          >
            <div className="font-medium text-slate-900">{messages.chatMode}</div>
            <div className="mt-1 text-sm text-slate-600">{messages.startFromChat}</div>
          </button>
          <button
            className={`rounded-2xl border p-4 text-left ${
              intakeMode === 'manual' ? 'border-blue-600 bg-blue-50' : 'border-slate-200'
            }`}
            onClick={() => setIntakeMode('manual')}
            type="button"
          >
            <div className="font-medium text-slate-900">{messages.manualMode}</div>
            <div className="mt-1 text-sm text-slate-600">{messages.startFromForm}</div>
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-900" htmlFor="documentLanguage">
          {messages.targetLanguage}
        </label>
        <select
          className="w-full rounded-xl border border-slate-300 px-3 py-2"
          id="documentLanguage"
          onChange={(event) => setDocumentLanguage(event.target.value as SupportedDocumentLanguage)}
          value={documentLanguage}
        >
          {supportedDocumentLanguages.map((language) => (
            <option key={language} value={language}>
              {language}
            </option>
          ))}
        </select>
      </div>

      <button
        className="rounded-full bg-brand px-5 py-3 text-sm font-medium text-brand-foreground disabled:opacity-60"
        disabled={isSubmitting}
        onClick={handleCreateCase}
        type="button"
      >
        {isSubmitting ? '...' : messages.createCase}
      </button>
    </div>
  );
}
