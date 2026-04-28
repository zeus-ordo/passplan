import { join } from 'node:path';

import { templateRowLimits } from '@/lib/documents/template-limits';

export type TemplateDocumentKey = 'form1' | 'form12' | 'form3';

export type TemplateDefinition = {
  key: TemplateDocumentKey;
  version: string;
  sourceDescription: string;
  coverageKeys: string[];
  renderTemplatePath: string;
  officialSourcePath: string;
  officialSourceFormat: 'docx';
  rowLimits: Record<string, number>;
};

export const templateRegistry: Record<TemplateDocumentKey, TemplateDefinition> = {
  form1: {
    key: 'form1',
    version: 'v1',
    sourceDescription: 'Official Form 1 source with prepared working placeholders.',
    coverageKeys: ['applicationDate', 'applicantName', 'nationalityOrRegion', 'address', 'phoneNumber', 'emailAddress'],
    renderTemplatePath: join(process.cwd(), 'templates', 'form1.docx'),
    officialSourcePath: join(process.cwd(), 'templates', 'official-form1.docx'),
    officialSourceFormat: 'docx',
    rowLimits: templateRowLimits.form1,
  },
  form12: {
    key: 'form12',
    version: 'v1',
    sourceDescription: 'Official Form 1-2 source with prepared working placeholders and financial row coverage.',
    coverageKeys: ['motivation', 'businessSummary', 'plannedFoundingDate', 'month12Activity', 'year1OperatingProfit'],
    renderTemplatePath: join(process.cwd(), 'templates', 'form1-2.docx'),
    officialSourcePath: join(process.cwd(), 'templates', 'official-form1-2.docx'),
    officialSourceFormat: 'docx',
    rowLimits: templateRowLimits.form12,
  },
  form3: {
    key: 'form3',
    version: 'v1',
    sourceDescription: 'Official Form 3 source with prepared working placeholders and resume/photo support.',
    coverageKeys: ['currentDate', 'nameInJapanese', 'academicContent6', 'qualificationContent7'],
    renderTemplatePath: join(process.cwd(), 'templates', 'form3.docx'),
    officialSourcePath: join(process.cwd(), 'templates', 'official-form3.docx'),
    officialSourceFormat: 'docx',
    rowLimits: templateRowLimits.form3,
  },
};
