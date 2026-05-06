import type { ReactNode } from 'react';

import { FieldHint } from '@/components/forms/field-hint';
import { RepeatableTableField, type RepeatableRow } from '@/components/forms/repeatable-table-field';
import { SectionCard } from '@/components/forms/section-card';
import type { FinanceAssumptions } from '@/lib/finance/generator';
import type { supportedIndustryCategories } from '@/lib/schema/case-schema';

type IndustryCategory = (typeof supportedIndustryCategories)[number] | null;

type BusinessFinanceSectionsProps = {
  businessConceptTitle: string;
  fukuokaTitle: string;
  operationsTitle: string;
  timelineTitle: string;
  financialTitle: string;
  exportReviewTitle: string;
  financeHelp: {
    title: string;
    description: string;
    steps: string[];
    note: string;
    sections: {
      overview: string;
      workflow: string;
      caution: string;
    };
    fieldHints: {
      year1Revenue: string;
      costRatio: string;
      expenseProfile: string;
      businessType: string;
      fullTimeHeadcount: string;
      partTimeHeadcount: string;
      annualFullTimeCostPerPerson: string;
      annualPartTimeCostPerPerson: string;
      growthRateYear2: string;
      growthRateYear3: string;
    };
    businessFieldHints: {
      businessSummary: string;
      plannedFoundingDate: string;
      productsOrServices: string;
      businessOfficeAddress: string;
      capitalInvestment: string;
      fukuokaMotivation: string;
      salesMethod: string;
      suppliersAndCosts: string;
      requiredResources: string;
      profitabilityReason: string;
    };
    timelineFieldHints: {
      phaseKey: string;
      dateLabel: string;
      activity: string;
      necessaryFunds: string;
    };
  };
  form12Errors: string[];
  financialErrors: string[];
  businessSummary: string;
  plannedFoundingDate: string;
  productsOrServices: string;
  businessOfficeAddress: string;
  capitalInvestment: string;
  fukuokaMotivation: string;
  businessRole: string;
  businessBackground: string;
  salesMethod: string;
  suppliersAndCosts: string;
  requiredResources: string;
  profitabilityReason: string;
  timelineRows: RepeatableRow[];
  financialInputs: Record<'year1' | 'year2' | 'year3', Record<string, string>>;
  financeAssumptions: Record<keyof FinanceAssumptions, string>;
  getFinancialExpectations: (year: 'year1' | 'year2' | 'year3') => { expectedGrossProfit: number; expectedOperatingProfit: number };
  onBusinessSummaryChange: (value: string) => void;
  onPlannedFoundingDateChange: (value: string) => void;
  onProductsOrServicesChange: (value: string) => void;
  onBusinessOfficeAddressChange: (value: string) => void;
  onCapitalInvestmentChange: (value: string) => void;
  onFukuokaMotivationChange: (value: string) => void;
  onBusinessRoleChange: (value: string) => void;
  onBusinessBackgroundChange: (value: string) => void;
  onSalesMethodChange: (value: string) => void;
  onSuppliersAndCostsChange: (value: string) => void;
  onRequiredResourcesChange: (value: string) => void;
  onProfitabilityReasonChange: (value: string) => void;
  onTimelineRowsChange: (rows: RepeatableRow[]) => void;
  onFinancialInputChange: (year: 'year1' | 'year2' | 'year3', key: 'sales' | 'costOfGoodsSold' | 'grossProfit' | 'sellingGeneralAdministrativeExpenses' | 'rentUtilitiesInternet' | 'advertisingExpense' | 'businessConsignmentExpense' | 'suppliesExpense' | 'travelTransportationExpense' | 'directorSalary' | 'employeeSalary' | 'legalWelfareExpense' | 'otherExpense' | 'operatingProfit', value: string) => void;
  onFinanceAssumptionChange: (key: keyof FinanceAssumptions, value: string) => void;
  onApplyIndustryPreset: () => void;
  onInferIndustryType: () => void;
  onResetFinanceGenerator: () => void;
  industryCategory: IndustryCategory;
  onIndustryCategoryChange: (value: IndustryCategory) => void;
  onGenerateFinance: () => void;
  onGenerateContentDraft: () => void;
  onGenerateContentAndFinance: () => void;
  onSaveExtendedSections: () => void;
  statusMessage: string;
  errorMessage?: string;
  unresolvedQuestions: string[];
  assumedFields: string[];
  isGeneratingDraftBundle: boolean;
};

export function BusinessFinanceSections(props: BusinessFinanceSectionsProps) {
  function renderLabeledField(label: string, hint: string, input: ReactNode) {
    return (
      <label className="space-y-2 text-sm font-medium text-slate-900">
        <span className="flex items-center gap-2">
          <span>{label}</span>
          <FieldHint text={hint} />
        </span>
        {input}
        <span className="block text-xs font-normal text-slate-500">{hint}</span>
      </label>
    );
  }

  return (
    <>
      <div id="business-concept">
        <SectionCard title={props.businessConceptTitle}>
          <div className="mb-4 flex flex-wrap gap-3">
            <button className="rounded-full border border-blue-300 px-4 py-2 text-sm font-medium text-blue-700" disabled={props.isGeneratingDraftBundle} onClick={props.onGenerateContentDraft} type="button">Generate content draft</button>
            <button className="rounded-full bg-blue-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-60" disabled={props.isGeneratingDraftBundle} onClick={props.onGenerateContentAndFinance} type="button">Generate content + finance</button>
          </div>
          {props.unresolvedQuestions.length > 0 ? (
            <div className="mb-4 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
              <div className="font-medium">Missing facts you can fill later</div>
              <ul className="mt-2 list-disc pl-5">
                {props.unresolvedQuestions.map((question) => (
                  <li key={question}>{question}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {props.assumedFields.length > 0 ? (
            <div className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              <div className="font-medium">AI-assumed fields</div>
              <div className="mt-2 break-words">{props.assumedFields.join(', ')}</div>
            </div>
          ) : null}
          {props.errorMessage ? <div className="mb-4 rounded-2xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-900">{props.errorMessage}</div> : null}
          {props.form12Errors.length > 0 ? (
            <div className="mb-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
              <ul className="list-disc pl-5">
                {props.form12Errors.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            </div>
          ) : null}
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm font-medium text-slate-900 md:col-span-2">
              <span className="flex items-center gap-2"><span>Business summary</span><FieldHint text={props.financeHelp.businessFieldHints.businessSummary} /></span>
              <textarea className="min-h-28 w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onBusinessSummaryChange(event.target.value)} value={props.businessSummary} />
              <span className="block text-xs font-normal text-slate-500">{props.financeHelp.businessFieldHints.businessSummary}</span>
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-900"><span className="flex items-center gap-2"><span>Planned founding date</span><FieldHint text={props.financeHelp.businessFieldHints.plannedFoundingDate} /></span><input className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onPlannedFoundingDateChange(event.target.value)} value={props.plannedFoundingDate} /><span className="block text-xs font-normal text-slate-500">{props.financeHelp.businessFieldHints.plannedFoundingDate}</span></label>
            <label className="space-y-2 text-sm font-medium text-slate-900"><span className="flex items-center gap-2"><span>Products or services</span><FieldHint text={props.financeHelp.businessFieldHints.productsOrServices} /></span><input className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onProductsOrServicesChange(event.target.value)} value={props.productsOrServices} /><span className="block text-xs font-normal text-slate-500">{props.financeHelp.businessFieldHints.productsOrServices}</span></label>
            <label className="space-y-2 text-sm font-medium text-slate-900"><span className="flex items-center gap-2"><span>Business office address</span><FieldHint text={props.financeHelp.businessFieldHints.businessOfficeAddress} /></span><input className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onBusinessOfficeAddressChange(event.target.value)} value={props.businessOfficeAddress} /><span className="block text-xs font-normal text-slate-500">{props.financeHelp.businessFieldHints.businessOfficeAddress}</span></label>
            <label className="space-y-2 text-sm font-medium text-slate-900"><span className="flex items-center gap-2"><span>Capital investment</span><FieldHint text={props.financeHelp.businessFieldHints.capitalInvestment} /></span><input className="w-full rounded-xl border border-slate-300 px-3 py-2" inputMode="numeric" onChange={(event) => props.onCapitalInvestmentChange(event.target.value)} value={props.capitalInvestment} /><span className="block text-xs font-normal text-slate-500">{props.financeHelp.businessFieldHints.capitalInvestment}</span></label>
          </div>
        </SectionCard>
      </div>

      <div id="fukuoka-motivation">
        <SectionCard title={props.fukuokaTitle}>
          <label className="space-y-2 text-sm font-medium text-slate-900">
            <span className="flex items-center gap-2"><span>Motivation for founding in Fukuoka</span><FieldHint text={props.financeHelp.businessFieldHints.fukuokaMotivation} /></span>
            <textarea className="min-h-28 w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onFukuokaMotivationChange(event.target.value)} value={props.fukuokaMotivation} />
            <span className="block text-xs font-normal text-slate-500">{props.financeHelp.businessFieldHints.fukuokaMotivation}</span>
          </label>
        </SectionCard>
      </div>

      <div id="business-operations">
        <SectionCard title={props.operationsTitle}>
          <div className="grid gap-4 lg:grid-cols-3">
            <label className="space-y-2 text-sm font-medium text-slate-900 lg:col-span-3"><span>Founder role</span><textarea className="min-h-24 w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onBusinessRoleChange(event.target.value)} value={props.businessRole} /></label>
            <label className="space-y-2 text-sm font-medium text-slate-900 lg:col-span-3"><span>Founder background</span><textarea className="min-h-24 w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onBusinessBackgroundChange(event.target.value)} value={props.businessBackground} /></label>
            <label className="space-y-2 text-sm font-medium text-slate-900 lg:col-span-3"><span className="flex items-center gap-2"><span>Sales method</span><FieldHint text={props.financeHelp.businessFieldHints.salesMethod} /></span><textarea className="min-h-24 w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onSalesMethodChange(event.target.value)} value={props.salesMethod} /><span className="block text-xs font-normal text-slate-500">{props.financeHelp.businessFieldHints.salesMethod}</span></label>
            <label className="space-y-2 text-sm font-medium text-slate-900 lg:col-span-3"><span className="flex items-center gap-2"><span>Suppliers and costs</span><FieldHint text={props.financeHelp.businessFieldHints.suppliersAndCosts} /></span><textarea className="min-h-24 w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onSuppliersAndCostsChange(event.target.value)} value={props.suppliersAndCosts} /><span className="block text-xs font-normal text-slate-500">{props.financeHelp.businessFieldHints.suppliersAndCosts}</span></label>
            <label className="space-y-2 text-sm font-medium text-slate-900 lg:col-span-3"><span className="flex items-center gap-2"><span>Required resources</span><FieldHint text={props.financeHelp.businessFieldHints.requiredResources} /></span><textarea className="min-h-24 w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onRequiredResourcesChange(event.target.value)} value={props.requiredResources} /><span className="block text-xs font-normal text-slate-500">{props.financeHelp.businessFieldHints.requiredResources}</span></label>
            <label className="space-y-2 text-sm font-medium text-slate-900 lg:col-span-3"><span className="flex items-center gap-2"><span>Profitability reason</span><FieldHint text={props.financeHelp.businessFieldHints.profitabilityReason} /></span><textarea className="min-h-24 w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onProfitabilityReasonChange(event.target.value)} value={props.profitabilityReason} /><span className="block text-xs font-normal text-slate-500">{props.financeHelp.businessFieldHints.profitabilityReason}</span></label>
          </div>
        </SectionCard>
      </div>

      <div id="timeline">
        <SectionCard title={props.timelineTitle}>
          <div className="mb-3 grid gap-2 text-xs text-slate-500 md:grid-cols-2">
            <span>Phase key: {props.financeHelp.timelineFieldHints.phaseKey}</span>
            <span>Date label: {props.financeHelp.timelineFieldHints.dateLabel}</span>
            <span>Activity: {props.financeHelp.timelineFieldHints.activity}</span>
            <span>Funds: {props.financeHelp.timelineFieldHints.necessaryFunds}</span>
          </div>
          <RepeatableTableField addLabel="Add schedule row" columns={[{ key: 'phaseKey', label: 'Phase key', placeholder: 'month1' }, { key: 'dateLabel', label: 'Date label', placeholder: '2026/04' }, { key: 'activity', label: 'Activity', placeholder: 'Market validation' }, { key: 'necessaryFunds', label: 'Funds', placeholder: '500', inputMode: 'numeric' }]} onChange={props.onTimelineRowsChange} rows={props.timelineRows} title="Scheduled activities" />
        </SectionCard>
      </div>

      <div id="financial-plan">
        <SectionCard title={props.financialTitle}>
          {props.financialErrors.length > 0 ? (
            <div className="mb-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
              <ul className="list-disc pl-5">
                {props.financialErrors.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            </div>
          ) : null}
          <div className="mb-4 space-y-3">
            <details className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
              <summary className="cursor-pointer list-none font-medium text-slate-900">{props.financeHelp.title}</summary>
              <div className="mt-3">
                <div className="font-medium text-slate-900">{props.financeHelp.sections.overview}</div>
                <p className="mt-2 leading-6">{props.financeHelp.description}</p>
              </div>
            </details>
            <details className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
              <summary className="cursor-pointer list-none font-medium text-slate-900">{props.financeHelp.sections.workflow}</summary>
              <ol className="mt-3 list-decimal pl-5">
                {props.financeHelp.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </details>
            <details className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
              <summary className="cursor-pointer list-none font-medium text-slate-900">{props.financeHelp.sections.caution}</summary>
              <p className="mt-3 text-amber-800">{props.financeHelp.note}</p>
            </details>
          </div>
          <div className="mb-4 rounded-2xl border border-slate-200 p-4">
            <div className="mb-3 text-sm font-semibold text-slate-900">Finance quick generator</div>
            <div className="grid gap-4 md:grid-cols-3">
              {renderLabeledField('Year 1 revenue', props.financeHelp.fieldHints.year1Revenue, <input className="w-full rounded-xl border border-slate-300 px-3 py-2" inputMode="numeric" onChange={(event) => props.onFinanceAssumptionChange('year1Revenue', event.target.value)} value={props.financeAssumptions.year1Revenue} />)}
              {renderLabeledField('Cost ratio', props.financeHelp.fieldHints.costRatio, <input className="w-full rounded-xl border border-slate-300 px-3 py-2" inputMode="decimal" onChange={(event) => props.onFinanceAssumptionChange('costRatio', event.target.value)} value={props.financeAssumptions.costRatio} />)}
              {renderLabeledField('Expense profile', props.financeHelp.fieldHints.expenseProfile, <select className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onFinanceAssumptionChange('expenseProfile', event.target.value)} value={props.financeAssumptions.expenseProfile}><option value="lean">lean</option><option value="standard">standard</option><option value="aggressive">aggressive</option></select>)}
              {renderLabeledField('Business type', props.financeHelp.fieldHints.businessType, <select className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onIndustryCategoryChange((event.target.value || null) as IndustryCategory)} value={props.industryCategory ?? ''}><option value="">standard default</option><option value="knowledgeCreation">knowledgeCreation</option><option value="healthMedicalWelfare">healthMedicalWelfare</option><option value="environmentEnergy">environmentEnergy</option><option value="logistics">logistics</option><option value="trade">trade</option></select>)}
              {renderLabeledField('Full-time headcount', props.financeHelp.fieldHints.fullTimeHeadcount, <input className="w-full rounded-xl border border-slate-300 px-3 py-2" inputMode="numeric" onChange={(event) => props.onFinanceAssumptionChange('fullTimeHeadcount', event.target.value)} value={props.financeAssumptions.fullTimeHeadcount} />)}
              {renderLabeledField('Part-time headcount', props.financeHelp.fieldHints.partTimeHeadcount, <input className="w-full rounded-xl border border-slate-300 px-3 py-2" inputMode="numeric" onChange={(event) => props.onFinanceAssumptionChange('partTimeHeadcount', event.target.value)} value={props.financeAssumptions.partTimeHeadcount} />)}
              {renderLabeledField('Annual full-time cost / person', props.financeHelp.fieldHints.annualFullTimeCostPerPerson, <input className="w-full rounded-xl border border-slate-300 px-3 py-2" inputMode="numeric" onChange={(event) => props.onFinanceAssumptionChange('annualFullTimeCostPerPerson', event.target.value)} value={props.financeAssumptions.annualFullTimeCostPerPerson} />)}
              {renderLabeledField('Annual part-time cost / person', props.financeHelp.fieldHints.annualPartTimeCostPerPerson, <input className="w-full rounded-xl border border-slate-300 px-3 py-2" inputMode="numeric" onChange={(event) => props.onFinanceAssumptionChange('annualPartTimeCostPerPerson', event.target.value)} value={props.financeAssumptions.annualPartTimeCostPerPerson} />)}
              {renderLabeledField('Year 2 growth rate', props.financeHelp.fieldHints.growthRateYear2, <input className="w-full rounded-xl border border-slate-300 px-3 py-2" inputMode="decimal" onChange={(event) => props.onFinanceAssumptionChange('growthRateYear2', event.target.value)} value={props.financeAssumptions.growthRateYear2} />)}
              {renderLabeledField('Year 3 growth rate', props.financeHelp.fieldHints.growthRateYear3, <input className="w-full rounded-xl border border-slate-300 px-3 py-2" inputMode="decimal" onChange={(event) => props.onFinanceAssumptionChange('growthRateYear3', event.target.value)} value={props.financeAssumptions.growthRateYear3} />)}
            </div>
            <div className="mt-4">
              <button className="mr-3 rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700" onClick={props.onInferIndustryType} type="button">Infer business type from summary</button>
              <button className="mr-3 rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700" onClick={props.onApplyIndustryPreset} type="button">Use business-type defaults</button>
              <button className="mr-3 rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700" onClick={props.onResetFinanceGenerator} type="button">Reset finance values</button>
              <button className="rounded-full bg-blue-700 px-4 py-2 text-sm font-medium text-white" onClick={props.onGenerateFinance} type="button">Generate 3-year finance</button>
            </div>
          </div>
          <div className="space-y-4">
            {(['year1', 'year2', 'year3'] as const).map((year) => (
              <div key={year} className="grid gap-4 rounded-2xl border border-slate-200 p-4 md:grid-cols-5">
                <div className="md:col-span-5 text-sm font-semibold text-slate-900">{year.toUpperCase()}</div>
                <label className="space-y-2 text-sm font-medium text-slate-900"><span>Sales</span><input data-testid={`${year}-sales`} className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onFinancialInputChange(year, 'sales', event.target.value)} value={props.financialInputs[year].sales} /></label>
                <label className="space-y-2 text-sm font-medium text-slate-900"><span>COGS</span><input data-testid={`${year}-cogs`} className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onFinancialInputChange(year, 'costOfGoodsSold', event.target.value)} value={props.financialInputs[year].costOfGoodsSold} /></label>
                <label className="space-y-2 text-sm font-medium text-slate-900"><span>Gross profit</span><input data-testid={`${year}-gross-profit`} className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onFinancialInputChange(year, 'grossProfit', event.target.value)} value={props.financialInputs[year].grossProfit} /></label>
                <label className="space-y-2 text-sm font-medium text-slate-900"><span>SG&amp;A</span><input data-testid={`${year}-sga`} className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onFinancialInputChange(year, 'sellingGeneralAdministrativeExpenses', event.target.value)} value={props.financialInputs[year].sellingGeneralAdministrativeExpenses} /></label>
                <label className="space-y-2 text-sm font-medium text-slate-900"><span>Operating profit</span><input data-testid={`${year}-operating-profit`} className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onFinancialInputChange(year, 'operatingProfit', event.target.value)} value={props.financialInputs[year].operatingProfit} /></label>
                <label className="space-y-2 text-sm font-medium text-slate-900"><span>Rent / utilities</span><input className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onFinancialInputChange(year, 'rentUtilitiesInternet', event.target.value)} value={props.financialInputs[year].rentUtilitiesInternet} /></label>
                <label className="space-y-2 text-sm font-medium text-slate-900"><span>Advertising</span><input className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onFinancialInputChange(year, 'advertisingExpense', event.target.value)} value={props.financialInputs[year].advertisingExpense} /></label>
                <label className="space-y-2 text-sm font-medium text-slate-900"><span>Consignment</span><input className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onFinancialInputChange(year, 'businessConsignmentExpense', event.target.value)} value={props.financialInputs[year].businessConsignmentExpense} /></label>
                <label className="space-y-2 text-sm font-medium text-slate-900"><span>Supplies</span><input className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onFinancialInputChange(year, 'suppliesExpense', event.target.value)} value={props.financialInputs[year].suppliesExpense} /></label>
                <label className="space-y-2 text-sm font-medium text-slate-900"><span>Travel / transportation</span><input className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onFinancialInputChange(year, 'travelTransportationExpense', event.target.value)} value={props.financialInputs[year].travelTransportationExpense} /></label>
                <label className="space-y-2 text-sm font-medium text-slate-900"><span>Director salary</span><input className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onFinancialInputChange(year, 'directorSalary', event.target.value)} value={props.financialInputs[year].directorSalary} /></label>
                <label className="space-y-2 text-sm font-medium text-slate-900"><span>Employee salary</span><input className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onFinancialInputChange(year, 'employeeSalary', event.target.value)} value={props.financialInputs[year].employeeSalary} /></label>
                <label className="space-y-2 text-sm font-medium text-slate-900"><span>Legal welfare</span><input className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onFinancialInputChange(year, 'legalWelfareExpense', event.target.value)} value={props.financialInputs[year].legalWelfareExpense} /></label>
                <label className="space-y-2 text-sm font-medium text-slate-900"><span>Other expense</span><input className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => props.onFinancialInputChange(year, 'otherExpense', event.target.value)} value={props.financialInputs[year].otherExpense} /></label>
                <div className="md:col-span-5 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                  Expected gross profit: {props.getFinancialExpectations(year).expectedGrossProfit} · Expected operating profit: {props.getFinancialExpectations(year).expectedOperatingProfit}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <div id="export-review">
        <SectionCard title={props.exportReviewTitle}>
          <div className="flex items-center gap-3">
            <button className="rounded-full bg-slate-900 px-5 py-3 text-sm font-medium text-white" onClick={props.onSaveExtendedSections} type="button">
              Save extended sections
            </button>
            {props.statusMessage ? <span className="text-sm text-emerald-700">{props.statusMessage}</span> : null}
          </div>
        </SectionCard>
      </div>
    </>
  );
}
