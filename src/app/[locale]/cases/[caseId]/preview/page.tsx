import { notFound } from 'next/navigation';

import { ExportPanel } from '@/components/export/export-panel';
import { DocumentPreviewTabs } from '@/components/preview/document-preview-tabs';
import { defaultLocale, isSupportedLocale, type AppLocale } from '@/lib/i18n/config';
import { getMessages } from '@/lib/i18n/messages';
import { mapCaseToForm1Template } from '@/lib/documents/form1-mapper';
import { mapCaseToForm12Template } from '@/lib/documents/form12-mapper';
import { mapCaseToForm3Template } from '@/lib/documents/form3-mapper';
import { FileCaseRepository } from '@/lib/storage/file-case-repository';

function asDisplayValue(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === '') {
    return '—';
  }
  return String(value);
}

type PreviewPageProps = {
  params: Promise<{
    locale: AppLocale;
    caseId: string;
  }>;
};

export default async function PreviewPage({ params }: PreviewPageProps) {
  const { locale, caseId } = await params;
  const resolvedLocale = isSupportedLocale(locale) ? locale : defaultLocale;
  const repository = new FileCaseRepository();
  const currentCase = await repository.getById(caseId);

  if (!currentCase) {
    notFound();
  }

  const messages = getMessages(resolvedLocale);
  const form1 = mapCaseToForm1Template(currentCase);
  const form12 = mapCaseToForm12Template(currentCase);
  const form3 = mapCaseToForm3Template(currentCase);
  const tabs = [
    {
      id: 'form1',
      label: messages.preview.form1,
      summary: 'Confirmation application overview with the applicant identity and contact information that appear at the top of the official form.',
      sections: [
        {
          title: 'Applicant summary',
          fields: [
            { label: 'Application date', value: asDisplayValue(form1.applicationDate) },
            { label: 'Applicant name', value: asDisplayValue(form1.applicantName) },
            { label: 'Nationality / region', value: asDisplayValue(form1.nationalityOrRegion) },
            { label: 'Address', value: asDisplayValue(form1.address) },
            { label: 'Phone number', value: asDisplayValue(form1.phoneNumber) },
            { label: 'Email', value: asDisplayValue(form1.emailAddress) },
          ],
        },
      ],
    },
    {
      id: 'form12',
      label: messages.preview.form12,
      summary: 'Business plan preview grouped by resume, business outline, scheduled activities, and financial planning.',
      sections: [
        {
          title: 'Founder and business profile',
          fields: [
            { label: 'Applicant name', value: asDisplayValue(form12.applicantName) },
            { label: 'Planned founding date', value: asDisplayValue(form12.plannedFoundingDate) },
            { label: 'Products / services', value: asDisplayValue(form12.productsOrServices) },
            { label: 'Business office address', value: asDisplayValue(form12.businessOfficeAddress) },
            { label: 'Capital investment', value: asDisplayValue(form12.capitalInvestment) },
          ],
        },
        {
          title: 'Narrative sections',
          paragraphs: [
            form12.motivation,
            form12.role,
            form12.background,
            form12.businessSummary,
            form12.salesMethod,
            form12.suppliersAndCosts,
            form12.requiredResources,
            form12.profitabilityReason,
          ],
        },
      ],
      tables: [
        {
          title: 'Shareholders',
          columns: ['Name', 'Address', 'Ownership ratio'],
          rows: form12.shareholders.length
            ? form12.shareholders.map((shareholder) => [shareholder.name, shareholder.address, asDisplayValue(shareholder.ownershipRatio)])
            : [['—', '—', '—']],
        },
        {
          title: 'Scheduled activities',
          columns: ['Phase', 'Activity', 'Funds'],
          rows: form12.scheduleRows.length
            ? form12.scheduleRows.map((row) => [row.dateLabel || row.phaseKey, row.activity, asDisplayValue(row.necessaryFunds)])
            : [['—', '—', '—']],
        },
        {
          title: 'Expected profits',
          columns: ['Metric', 'Year 1', 'Year 2', 'Year 3'],
          rows: [
            ['Sales', asDisplayValue(form12.year1Sales), asDisplayValue(form12.year2Sales), asDisplayValue(form12.year3Sales)],
            ['COGS', asDisplayValue(form12.year1CostOfGoodsSold), asDisplayValue(form12.year2CostOfGoodsSold), asDisplayValue(form12.year3CostOfGoodsSold)],
            ['Gross profit', asDisplayValue(form12.year1GrossProfit), asDisplayValue(form12.year2GrossProfit), asDisplayValue(form12.year3GrossProfit)],
            ['Operating profit', asDisplayValue(form12.year1OperatingProfit), asDisplayValue(form12.year2OperatingProfit), asDisplayValue(form12.year3OperatingProfit)],
            ['Profit after taxes', asDisplayValue(form12.year1ProfitAfterTaxes), asDisplayValue(form12.year2ProfitAfterTaxes), asDisplayValue(form12.year3ProfitAfterTaxes)],
          ],
        },
      ],
    },
    {
      id: 'form3',
      label: messages.preview.form3,
      summary: 'Resume preview organized into applicant identity, addresses, and timeline-style history blocks.',
      sections: [
        {
          title: 'Identity',
          fields: [
            { label: 'Current date', value: asDisplayValue(form3.currentDate) },
            { label: 'Furigana', value: asDisplayValue(form3.furigana) },
            { label: 'Name in Japanese', value: asDisplayValue(form3.nameInJapanese) },
            { label: 'Date of birth', value: asDisplayValue(form3.dateOfBirth) },
            { label: 'Current address', value: asDisplayValue(form3.currentAddress) },
            { label: 'Contact address', value: asDisplayValue(form3.contactAddress) },
            { label: 'Resume photo file', value: asDisplayValue(form3.photoFileName) },
          ],
        },
        {
          title: 'Notes and household information',
          fields: [
            { label: 'Special notes', value: asDisplayValue(form3.specialNotes) },
            { label: 'Dependents', value: asDisplayValue(form3.dependentsCount) },
            { label: 'Has spouse', value: asDisplayValue(form3.hasSpouse) },
            { label: 'Supports spouse', value: asDisplayValue(form3.supportsSpouse) },
          ],
        },
      ],
      tables: [
        {
          title: 'Academic history',
          columns: ['Year', 'Month', 'Content'],
          rows: form3.academicHistory.length
            ? form3.academicHistory.map((row) => [row.year, row.month, row.content])
            : [['—', '—', '—']],
        },
        {
          title: 'Work history',
          columns: ['Year', 'Month', 'Content'],
          rows: form3.workHistory.length
            ? form3.workHistory.map((row) => [row.year, row.month, row.content])
            : [['—', '—', '—']],
        },
        {
          title: 'Licenses and qualifications',
          columns: ['Year', 'Month', 'Content'],
          rows: form3.qualifications.length
            ? form3.qualifications.map((row) => [row.year, row.month, row.content])
            : [['—', '—', '—']],
        },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold text-slate-950">{messages.preview.title}</h1>
      <DocumentPreviewTabs tabs={tabs} />
      <ExportPanel caseId={caseId} currentCase={currentCase} labels={messages.export} locale={resolvedLocale} />
    </div>
  );
}
