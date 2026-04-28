'use client';

import { useMemo, useState } from 'react';

import type { MessageCatalog } from '@/lib/i18n/messages/types';
import { getRuntimeEnvironmentStatus } from '@/lib/runtime/environment';
import { validateFinancialPlan } from '@/lib/validation/financial-validation';
import { validateLayoutConstraints } from '@/lib/validation/layout-validation';
import type { CaseDraft } from '@/types/case';

type ExportPanelProps = {
  caseId: string;
  labels: MessageCatalog['export'];
  currentCase: CaseDraft;
  locale: string;
};

function getBlockerAnchor(message: string) {
  if (message.toLowerCase().includes('shareholder') || message.toLowerCase().includes('board member')) {
    return 'business-operations';
  }
  if (message.toLowerCase().includes('academic') || message.toLowerCase().includes('qualification') || message.toLowerCase().includes('work history')) {
    return 'resume';
  }
  if (message.toLowerCase().includes('gross profit') || message.toLowerCase().includes('operating profit')) {
    return 'financial-plan';
  }
  return 'export-review';
}

export function ExportPanel({ caseId, labels, currentCase, locale }: ExportPanelProps) {
  const [selectedFormat, setSelectedFormat] = useState<'docx' | 'pdf'>('docx');
  const [selectedDocument, setSelectedDocument] = useState<'form1' | 'form12' | 'form3' | 'bundle'>('bundle');
  const [selectedLanguages, setSelectedLanguages] = useState<Array<'zh-TW' | 'en' | 'ja'>>([currentCase.documentLanguage]);
  const runtime = getRuntimeEnvironmentStatus();
  const validationSummary = useMemo(() => {
    const layout = validateLayoutConstraints(currentCase);
    const financial = validateFinancialPlan(currentCase);
    return [...layout.blockingErrors, ...financial.errors];
  }, [currentCase]);

  const exportSummary = useMemo(
    () => [
      `Document language: ${currentCase.documentLanguage}`,
      `AI generation source: ${runtime.ai.provider}`,
      'Available single-file exports: DOCX Form 1, PDF Form 1',
      'Available bundle exports: DOCX ZIP, PDF ZIP',
    ],
    [currentCase.documentLanguage, runtime.ai.provider],
  );
  const firstBlockerAnchor = validationSummary.length > 0 ? getBlockerAnchor(validationSummary[0]) : null;

  const exportHref = useMemo(() => {
    const languageQuery = selectedLanguages.length > 0 ? `&languages=${selectedLanguages.join(',')}` : '';
    if (selectedFormat === 'docx') {
      return selectedDocument === 'bundle'
        ? `/api/cases/${caseId}/export/docx?languages=${selectedLanguages.join(',')}`
        : `/api/cases/${caseId}/export/docx?document=${selectedDocument}${languageQuery}`;
    }

    return selectedDocument === 'bundle'
      ? `/api/cases/${caseId}/export/pdf?languages=${selectedLanguages.join(',')}`
      : `/api/cases/${caseId}/export/pdf?document=${selectedDocument}${languageQuery}`;
  }, [caseId, selectedDocument, selectedFormat, selectedLanguages]);

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">{labels.title}</h2>
      <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
        <div className="font-medium text-slate-900">Download summary</div>
        <ul className="mt-2 list-disc pl-5">
          {exportSummary.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div className="mt-4 grid gap-4 rounded-2xl border border-slate-200 p-4 md:grid-cols-3">
        <label className="space-y-2 text-sm font-medium text-slate-900">
          <span>Document language</span>
          <div className="space-y-2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-slate-700">
            {(['zh-TW', 'en', 'ja'] as const).map((language) => (
              <label key={language} className="flex items-center gap-2 text-sm">
                <input
                  checked={selectedLanguages.includes(language)}
                  onChange={(event) => {
                    setSelectedLanguages((current) =>
                      event.target.checked ? Array.from(new Set([...current, language])) : current.filter((item) => item !== language),
                    );
                  }}
                  type="checkbox"
                />
                <span>{language}</span>
              </label>
            ))}
          </div>
        </label>
        <label className="space-y-2 text-sm font-medium text-slate-900">
          <span>Format</span>
          <select className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => setSelectedFormat(event.target.value as 'docx' | 'pdf')} value={selectedFormat}>
            <option value="docx">DOCX</option>
            <option value="pdf">PDF</option>
          </select>
        </label>
        <label className="space-y-2 text-sm font-medium text-slate-900">
          <span>Document set</span>
          <select className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => setSelectedDocument(event.target.value as 'form1' | 'form12' | 'form3' | 'bundle')} value={selectedDocument}>
            <option value="bundle">Bundle</option>
            <option value="form1">Form 1</option>
            <option value="form12">Form 1-2</option>
            <option value="form3">Form 3</option>
          </select>
        </label>
      </div>
      {validationSummary.length > 0 ? (
        <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <div className="flex items-center justify-between gap-3">
            <div className="font-medium">Export blockers</div>
            {firstBlockerAnchor ? (
              <a className="underline" href={`/${locale}/cases/${caseId}/edit#${firstBlockerAnchor}`}>
                Go fix blockers
              </a>
            ) : null}
          </div>
          <ul className="mt-2 list-disc pl-5">
            {validationSummary.map((item) => (
              <li key={item}>
                <a className="underline" href={`/${locale}/cases/${caseId}/edit#${getBlockerAnchor(item)}`}>
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-3">
        <a className="rounded-full border border-slate-300 px-4 py-2 text-sm text-slate-700" href={`/api/cases/${caseId}/export/docx?document=form1`}>
          {labels.docx}
        </a>
        <a className="rounded-full border border-slate-300 px-4 py-2 text-sm text-slate-700" href={`/api/cases/${caseId}/export/pdf?document=form1`}>
          {labels.pdf}
        </a>
        <a className="rounded-full bg-brand px-4 py-2 text-sm text-brand-foreground" href={`/api/cases/${caseId}/export/docx`}>
          {labels.bundle} DOCX
        </a>
        <a className="rounded-full bg-slate-900 px-4 py-2 text-sm text-white" href={`/api/cases/${caseId}/export/pdf`}>
          {labels.bundle} PDF
        </a>
        <a className="rounded-full bg-emerald-600 px-4 py-2 text-sm text-white" href={exportHref}>
          Download selected option
        </a>
      </div>
    </section>
  );
}
