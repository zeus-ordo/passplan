import type { ChangeEvent } from 'react';

import { FieldHint } from '@/components/forms/field-hint';
import { SectionCard } from '@/components/forms/section-card';
import { supportedDocumentLanguages, type SupportedDocumentLanguage } from '@/lib/schema/case-schema-support';
import type { CaseDraft } from '@/types/case';

type ApplicantMetadataSectionProps = {
  labels: {
    title: string;
    basicApplicantFields: string;
    fullName: string;
    nationalityOrRegion: string;
    phoneNumber: string;
    currentDocumentLanguage: string;
    saveApplicantSection: string;
    regenerateLanguageDraft: string;
    applicantFieldHints: {
      fullName: string;
      nameInJapanese: string;
      furigana: string;
      nationalityOrRegion: string;
      dateOfBirth: string;
      phoneNumber: string;
      documentLanguage: string;
    };
  };
  caseValidationErrors: string[];
  fullName: string;
  nameInJapanese: string;
  furigana: string;
  nationalityOrRegion: string;
  dateOfBirth: string;
  phoneNumber: string;
  caseTitle: string;
  caseStatus: CaseDraft['caseMetadata']['status'];
  documentLanguage: SupportedDocumentLanguage;
  statusMessage: string;
  errorMessage: string;
  isRegeneratingLanguageDraft: boolean;
  onFullNameChange: (value: string) => void;
  onNameInJapaneseChange: (value: string) => void;
  onFuriganaChange: (value: string) => void;
  onNationalityChange: (value: string) => void;
  onDateOfBirthChange: (value: string) => void;
  onPhoneNumberChange: (value: string) => void;
  onCaseTitleChange: (value: string) => void;
  onCaseStatusChange: (value: CaseDraft['caseMetadata']['status']) => void;
  onDocumentLanguageChange: (value: SupportedDocumentLanguage) => void;
  onSave: () => void;
  onRegenerateLanguageDraft: () => void;
};

export function ApplicantMetadataSection(props: ApplicantMetadataSectionProps) {
  function renderLabel(label: string, hint: string) {
    return (
      <span className="flex items-center gap-2">
        <span>{label}</span>
        <FieldHint text={hint} />
      </span>
    );
  }

  return (
    <>
      <SectionCard title="Case metadata">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2 text-sm font-medium text-slate-900">
            <span>Case title</span>
            <input className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onCaseTitleChange(event.target.value)} value={props.caseTitle} />
          </label>
          <label className="space-y-2 text-sm font-medium text-slate-900">
            <span>Case status</span>
            <select className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onCaseStatusChange(event.target.value as CaseDraft['caseMetadata']['status'])} value={props.caseStatus}>
              <option value="draft">draft</option>
              <option value="in_review">in_review</option>
              <option value="ready">ready</option>
              <option value="archived">archived</option>
            </select>
          </label>
        </div>
      </SectionCard>

      <div id="applicant-info">
        <SectionCard description={props.labels.basicApplicantFields} title={props.labels.title}>
          {props.caseValidationErrors.length > 0 ? (
            <div className="mb-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
              <ul className="list-disc pl-5">
                {props.caseValidationErrors.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            </div>
          ) : null}
          <div className="grid gap-4 md:grid-cols-3">
            <label className="space-y-2 text-sm font-medium text-slate-900">
              {renderLabel(props.labels.fullName, props.labels.applicantFieldHints.fullName)}
              <input className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onFullNameChange(event.target.value)} value={props.fullName} />
              <span className="block text-xs font-normal text-slate-500">{props.labels.applicantFieldHints.fullName}</span>
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-900">
              {renderLabel('Name in Japanese', props.labels.applicantFieldHints.nameInJapanese)}
              <input className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onNameInJapaneseChange(event.target.value)} value={props.nameInJapanese} />
              <span className="block text-xs font-normal text-slate-500">{props.labels.applicantFieldHints.nameInJapanese}</span>
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-900">
              {renderLabel('Furigana', props.labels.applicantFieldHints.furigana)}
              <input className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onFuriganaChange(event.target.value)} value={props.furigana} />
              <span className="block text-xs font-normal text-slate-500">{props.labels.applicantFieldHints.furigana}</span>
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-900">
              {renderLabel(props.labels.nationalityOrRegion, props.labels.applicantFieldHints.nationalityOrRegion)}
              <input className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onNationalityChange(event.target.value)} value={props.nationalityOrRegion} />
              <span className="block text-xs font-normal text-slate-500">{props.labels.applicantFieldHints.nationalityOrRegion}</span>
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-900">
              {renderLabel('Date of birth', props.labels.applicantFieldHints.dateOfBirth)}
              <input className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onDateOfBirthChange(event.target.value)} value={props.dateOfBirth} />
              <span className="block text-xs font-normal text-slate-500">{props.labels.applicantFieldHints.dateOfBirth}</span>
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-900">
              {renderLabel(props.labels.phoneNumber, props.labels.applicantFieldHints.phoneNumber)}
              <input className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onPhoneNumberChange(event.target.value)} value={props.phoneNumber} />
              <span className="block text-xs font-normal text-slate-500">{props.labels.applicantFieldHints.phoneNumber}</span>
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-900">
              {renderLabel(props.labels.currentDocumentLanguage, props.labels.applicantFieldHints.documentLanguage)}
              <select className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onDocumentLanguageChange(event.target.value as SupportedDocumentLanguage)} value={props.documentLanguage}>
                {supportedDocumentLanguages.map((language) => (
                  <option key={language} value={language}>
                    {language}
                  </option>
                ))}
              </select>
              <span className="block text-xs font-normal text-slate-500">{props.labels.applicantFieldHints.documentLanguage}</span>
            </label>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <button className="rounded-full bg-brand px-5 py-3 text-sm font-medium text-brand-foreground" onClick={props.onSave} type="button">
              {props.labels.saveApplicantSection}
            </button>
            <button className="rounded-full border border-slate-300 px-5 py-3 text-sm font-medium text-slate-700 disabled:opacity-60" disabled={props.isRegeneratingLanguageDraft} onClick={props.onRegenerateLanguageDraft} type="button">
              {props.labels.regenerateLanguageDraft}
            </button>
            {props.statusMessage ? <span className="text-sm text-emerald-700">{props.statusMessage}</span> : null}
            {props.errorMessage ? <span className="text-sm text-amber-700">{props.errorMessage}</span> : null}
          </div>
        </SectionCard>
      </div>
    </>
  );
}
