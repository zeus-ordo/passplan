'use client';

import { useState } from 'react';

import { IntakeChatPanel } from '@/components/chat/intake-chat-panel';
import { buildCaseDraftFromEditorState, getEditorDraftStateFromCase } from '@/components/forms/case-editor-draft-state';
import { ApplicantMetadataSection } from '@/components/forms/applicant-metadata-section';
import { BusinessFinanceSections } from '@/components/forms/business-finance-sections';
import { generateThreeYearFinancePlan, type FinanceAssumptions } from '@/lib/finance/generator';
import { inferIndustryCategoryFromSummary } from '@/lib/finance/inference';
import { getFinancePresetForIndustry } from '@/lib/finance/presets';
import { SectionCard } from '@/components/forms/section-card';
import { RepeatableTableField, type RepeatableRow } from '@/components/forms/repeatable-table-field';
import { ResumeSection } from '@/components/forms/resume-section';
import type { DraftableSection, SectionDraftResult } from '@/lib/ai/section-service';
import type { AppLocale } from '@/lib/i18n/config';
import type { MessageCatalog } from '@/lib/i18n/messages/types';
import { supportedDocumentLanguages, type SupportedDocumentLanguage } from '@/lib/schema/case-schema-support';
import { validateCaseDraft } from '@/lib/validation/case-validation';
import { validateFinancialPlan } from '@/lib/validation/financial-validation';
import type { CaseDraft } from '@/types/case';

type CaseEditorProps = {
  initialCase: CaseDraft;
  locale: AppLocale;
  labels: MessageCatalog['editor'];
};

function serializeHistory(rows: CaseDraft['resume']['academicHistory']) {
  return rows.map((row) => [row.year, row.month, row.content].filter(Boolean).join(' | ')).join('\n');
}

function historyRowsToUiRows(rows: CaseDraft['resume']['academicHistory']): RepeatableRow[] {
  return rows.map((row, index) => ({
    id: `history-${index}-${row.year}-${row.month}`,
    values: {
      year: row.year,
      month: row.month,
      content: row.content,
    },
  }));
}

function scheduleRowsToUiRows(rows: CaseDraft['activitySchedule']): RepeatableRow[] {
  return rows.map((row, index) => ({
    id: `schedule-${index}-${row.phaseKey}`,
    values: {
      phaseKey: row.phaseKey,
      dateLabel: row.dateLabel,
      activity: row.activity,
      necessaryFunds: String(row.necessaryFunds),
    },
  }));
}

function uiRowsToHistory(rows: RepeatableRow[]) {
  return rows
    .map((row) => ({
      year: row.values.year?.trim() ?? '',
      month: row.values.month?.trim() ?? '',
      content: row.values.content?.trim() ?? '',
    }))
    .filter((row) => row.year || row.month || row.content);
}

function uiRowsToSchedule(rows: RepeatableRow[]) {
  return rows
    .map((row) => ({
      phaseKey: row.values.phaseKey?.trim() ?? '',
      dateLabel: row.values.dateLabel?.trim() ?? '',
      activity: row.values.activity?.trim() ?? '',
      necessaryFunds: Number(row.values.necessaryFunds ?? '0') || 0,
    }))
    .filter((row) => row.phaseKey || row.dateLabel || row.activity || row.necessaryFunds);
}

function financialValuesToInputs(values: CaseDraft['profitPlan']['years']) {
  return {
    year1: {
      sales: String(values.year1.sales),
      costOfGoodsSold: String(values.year1.costOfGoodsSold),
      grossProfit: String(values.year1.grossProfit),
      sellingGeneralAdministrativeExpenses: String(values.year1.sellingGeneralAdministrativeExpenses),
      rentUtilitiesInternet: String(values.year1.rentUtilitiesInternet),
      advertisingExpense: String(values.year1.advertisingExpense),
      businessConsignmentExpense: String(values.year1.businessConsignmentExpense),
      suppliesExpense: String(values.year1.suppliesExpense),
      travelTransportationExpense: String(values.year1.travelTransportationExpense),
      directorSalary: String(values.year1.directorSalary),
      employeeSalary: String(values.year1.employeeSalary),
      legalWelfareExpense: String(values.year1.legalWelfareExpense),
      otherExpense: String(values.year1.otherExpense),
      operatingProfit: String(values.year1.operatingProfit),
    },
    year2: {
      sales: String(values.year2.sales),
      costOfGoodsSold: String(values.year2.costOfGoodsSold),
      grossProfit: String(values.year2.grossProfit),
      sellingGeneralAdministrativeExpenses: String(values.year2.sellingGeneralAdministrativeExpenses),
      rentUtilitiesInternet: String(values.year2.rentUtilitiesInternet),
      advertisingExpense: String(values.year2.advertisingExpense),
      businessConsignmentExpense: String(values.year2.businessConsignmentExpense),
      suppliesExpense: String(values.year2.suppliesExpense),
      travelTransportationExpense: String(values.year2.travelTransportationExpense),
      directorSalary: String(values.year2.directorSalary),
      employeeSalary: String(values.year2.employeeSalary),
      legalWelfareExpense: String(values.year2.legalWelfareExpense),
      otherExpense: String(values.year2.otherExpense),
      operatingProfit: String(values.year2.operatingProfit),
    },
    year3: {
      sales: String(values.year3.sales),
      costOfGoodsSold: String(values.year3.costOfGoodsSold),
      grossProfit: String(values.year3.grossProfit),
      sellingGeneralAdministrativeExpenses: String(values.year3.sellingGeneralAdministrativeExpenses),
      rentUtilitiesInternet: String(values.year3.rentUtilitiesInternet),
      advertisingExpense: String(values.year3.advertisingExpense),
      businessConsignmentExpense: String(values.year3.businessConsignmentExpense),
      suppliesExpense: String(values.year3.suppliesExpense),
      travelTransportationExpense: String(values.year3.travelTransportationExpense),
      directorSalary: String(values.year3.directorSalary),
      employeeSalary: String(values.year3.employeeSalary),
      legalWelfareExpense: String(values.year3.legalWelfareExpense),
      otherExpense: String(values.year3.otherExpense),
      operatingProfit: String(values.year3.operatingProfit),
    },
  };
}

function financeAssumptionsToInputs(assumptions: CaseDraft['profitPlan']['assumptions']) {
  return {
    year1Revenue: String(assumptions.year1Revenue),
    costRatio: String(assumptions.costRatio),
    fullTimeHeadcount: String(assumptions.fullTimeHeadcount),
    partTimeHeadcount: String(assumptions.partTimeHeadcount),
    annualFullTimeCostPerPerson: String(assumptions.annualFullTimeCostPerPerson),
    annualPartTimeCostPerPerson: String(assumptions.annualPartTimeCostPerPerson),
    growthRateYear2: String(assumptions.growthRateYear2),
    growthRateYear3: String(assumptions.growthRateYear3),
    expenseProfile: assumptions.expenseProfile,
  } satisfies Record<keyof FinanceAssumptions, string>;
}

function parseHistory(input: string) {
  return input
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [year = '', month = '', ...rest] = line.split('|').map((segment) => segment.trim());
      return {
        year,
        month,
        content: rest.join(' | '),
      };
    });
}

function serializeSchedule(rows: CaseDraft['activitySchedule']) {
  return rows.map((row) => [row.phaseKey, row.dateLabel, row.activity, row.necessaryFunds].join(' | ')).join('\n');
}

function parseSchedule(input: string) {
  return input
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [phaseKey = '', dateLabel = '', activity = '', necessaryFunds = '0'] = line.split('|').map((segment) => segment.trim());
      return {
        phaseKey,
        dateLabel,
        activity,
        necessaryFunds: Number(necessaryFunds) || 0,
      };
    });
}

export function CaseEditor({ initialCase, locale, labels }: CaseEditorProps) {
  const initialEditorState = getEditorDraftStateFromCase(initialCase);
  const [currentCase, setCurrentCase] = useState(initialCase);
  const [fullName, setFullName] = useState(initialEditorState.fullName);
  const [caseTitle, setCaseTitle] = useState(initialEditorState.caseTitle);
  const [caseStatus, setCaseStatus] = useState(initialEditorState.caseStatus);
  const [nameInJapanese, setNameInJapanese] = useState(initialEditorState.nameInJapanese);
  const [furigana, setFurigana] = useState(initialEditorState.furigana);
  const [dateOfBirth, setDateOfBirth] = useState(initialEditorState.dateOfBirth);
  const [nationalityOrRegion, setNationalityOrRegion] = useState(initialEditorState.nationalityOrRegion);
  const [phoneNumber, setPhoneNumber] = useState(initialEditorState.phoneNumber);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [intakeTranscript, setIntakeTranscript] = useState('');
  const [isApplyingIntake, setIsApplyingIntake] = useState(false);
  const [academicRows, setAcademicRows] = useState(initialEditorState.academicRows);
  const [workRows, setWorkRows] = useState(initialEditorState.workRows);
  const [qualificationRows, setQualificationRows] = useState(initialEditorState.qualificationRows);
  const [specialNotes, setSpecialNotes] = useState(initialEditorState.specialNotes);
  const [businessSummary, setBusinessSummary] = useState(initialEditorState.businessSummary);
  const [fukuokaMotivation, setFukuokaMotivation] = useState(initialEditorState.fukuokaMotivation);
  const [businessRole, setBusinessRole] = useState(initialEditorState.businessRole);
  const [businessBackground, setBusinessBackground] = useState(initialEditorState.businessBackground);
  const [plannedFoundingDate, setPlannedFoundingDate] = useState(initialEditorState.plannedFoundingDate);
  const [productsOrServices, setProductsOrServices] = useState(initialEditorState.productsOrServices);
  const [businessOfficeAddress, setBusinessOfficeAddress] = useState(initialEditorState.businessOfficeAddress);
  const [capitalInvestment, setCapitalInvestment] = useState(initialEditorState.capitalInvestment);
  const [industryCategory, setIndustryCategory] = useState(initialEditorState.industryCategory);
  const [salesMethod, setSalesMethod] = useState(initialEditorState.salesMethod);
  const [suppliersAndCosts, setSuppliersAndCosts] = useState(initialEditorState.suppliersAndCosts);
  const [requiredResources, setRequiredResources] = useState(initialEditorState.requiredResources);
  const [profitabilityReason, setProfitabilityReason] = useState(initialEditorState.profitabilityReason);
  const [timelineRows, setTimelineRows] = useState(initialEditorState.timelineRows);
  const [financialInputs, setFinancialInputs] = useState(initialEditorState.financialInputs);
  const [financeAssumptions, setFinanceAssumptions] = useState(initialEditorState.financeAssumptions);
  const [documentLanguage, setDocumentLanguage] = useState<SupportedDocumentLanguage>(initialEditorState.documentLanguage);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState(initialEditorState.photoPreviewUrl);
  const [isRegeneratingLanguageDraft, setIsRegeneratingLanguageDraft] = useState(false);
  const [isGeneratingDraftBundle, setIsGeneratingDraftBundle] = useState(false);
  const [draftPreview, setDraftPreview] = useState<{
    section: DraftableSection;
    currentText: string;
    suggestedText: string;
    unresolvedQuestions: string[];
    assumedFields: string[];
  } | null>(null);
  const caseValidation = validateCaseDraft(currentCase);
  const financialValidation = validateFinancialPlan(currentCase);

  function applyCaseToEditor(nextCase: CaseDraft) {
    const nextState = getEditorDraftStateFromCase(nextCase);

    setCurrentCase(nextCase);
    setFullName(nextState.fullName);
    setCaseTitle(nextState.caseTitle);
    setCaseStatus(nextState.caseStatus);
    setNameInJapanese(nextState.nameInJapanese);
    setFurigana(nextState.furigana);
    setDateOfBirth(nextState.dateOfBirth);
    setNationalityOrRegion(nextState.nationalityOrRegion);
    setPhoneNumber(nextState.phoneNumber);
    setAcademicRows(nextState.academicRows);
    setWorkRows(nextState.workRows);
    setQualificationRows(nextState.qualificationRows);
    setSpecialNotes(nextState.specialNotes);
    setBusinessSummary(nextState.businessSummary);
    setFukuokaMotivation(nextState.fukuokaMotivation);
    setBusinessRole(nextState.businessRole);
    setBusinessBackground(nextState.businessBackground);
    setPlannedFoundingDate(nextState.plannedFoundingDate);
    setProductsOrServices(nextState.productsOrServices);
    setBusinessOfficeAddress(nextState.businessOfficeAddress);
    setCapitalInvestment(nextState.capitalInvestment);
    setIndustryCategory(nextState.industryCategory);
    setSalesMethod(nextState.salesMethod);
    setSuppliersAndCosts(nextState.suppliersAndCosts);
    setRequiredResources(nextState.requiredResources);
    setProfitabilityReason(nextState.profitabilityReason);
    setTimelineRows(nextState.timelineRows);
    setFinancialInputs(nextState.financialInputs);
    setFinanceAssumptions(nextState.financeAssumptions);
    setDocumentLanguage(nextState.documentLanguage);
    setPhotoPreviewUrl(nextState.photoPreviewUrl);
  }

  function makeCurrentDraftSnapshot(): CaseDraft {
    return buildCaseDraftFromEditorState(currentCase, {
      fullName,
      caseTitle,
      caseStatus,
      nameInJapanese,
      furigana,
      dateOfBirth,
      nationalityOrRegion,
      phoneNumber,
      academicRows,
      workRows,
      qualificationRows,
      specialNotes,
      businessSummary,
      fukuokaMotivation,
      businessRole,
      businessBackground,
      plannedFoundingDate,
      productsOrServices,
      businessOfficeAddress,
      capitalInvestment,
      industryCategory,
      salesMethod,
      suppliersAndCosts,
      requiredResources,
      profitabilityReason,
      timelineRows,
      financialInputs,
      financeAssumptions,
      documentLanguage,
      photoPreviewUrl,
    });
  }

  function setFinancialInput(
    year: 'year1' | 'year2' | 'year3',
    key:
      | 'sales'
      | 'costOfGoodsSold'
      | 'grossProfit'
      | 'sellingGeneralAdministrativeExpenses'
      | 'rentUtilitiesInternet'
      | 'advertisingExpense'
      | 'businessConsignmentExpense'
      | 'suppliesExpense'
      | 'travelTransportationExpense'
      | 'directorSalary'
      | 'employeeSalary'
      | 'legalWelfareExpense'
      | 'otherExpense'
      | 'operatingProfit',
    value: string,
  ) {
    setFinancialInputs((current) => ({
      ...current,
      [year]: {
        ...current[year],
        [key]: value,
      },
    }));
  }

  function getFinancialExpectations(year: 'year1' | 'year2' | 'year3') {
    const current = financialInputs[year];
    const sales = Number(current.sales) || 0;
    const costOfGoodsSold = Number(current.costOfGoodsSold) || 0;
    const grossProfit = Number(current.grossProfit) || 0;
    const sellingGeneralAdministrativeExpenses = Number(current.sellingGeneralAdministrativeExpenses) || 0;

    return {
      expectedGrossProfit: sales - costOfGoodsSold,
      expectedOperatingProfit: grossProfit - sellingGeneralAdministrativeExpenses,
    };
  }

  function setFinanceAssumption(key: keyof FinanceAssumptions, value: string) {
    setFinanceAssumptions((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function handleGenerateFinance() {
    const assumptions: FinanceAssumptions = {
      year1Revenue: Number(financeAssumptions.year1Revenue) || 0,
      costRatio: Number(financeAssumptions.costRatio) || 0,
      fullTimeHeadcount: Number(financeAssumptions.fullTimeHeadcount) || 0,
      partTimeHeadcount: Number(financeAssumptions.partTimeHeadcount) || 0,
      annualFullTimeCostPerPerson: Number(financeAssumptions.annualFullTimeCostPerPerson) || 0,
      annualPartTimeCostPerPerson: Number(financeAssumptions.annualPartTimeCostPerPerson) || 0,
      growthRateYear2: Number(financeAssumptions.growthRateYear2) || 0,
      growthRateYear3: Number(financeAssumptions.growthRateYear3) || 0,
      expenseProfile: (financeAssumptions.expenseProfile as FinanceAssumptions['expenseProfile']) || 'standard',
    };
    const generated = generateThreeYearFinancePlan(assumptions);

    setFinancialInputs({
      year1: {
        sales: String(generated.year1.sales),
        costOfGoodsSold: String(generated.year1.costOfGoodsSold),
        grossProfit: String(generated.year1.grossProfit),
        sellingGeneralAdministrativeExpenses: String(generated.year1.sellingGeneralAdministrativeExpenses),
        rentUtilitiesInternet: String(generated.year1.rentUtilitiesInternet),
        advertisingExpense: String(generated.year1.advertisingExpense),
        businessConsignmentExpense: String(generated.year1.businessConsignmentExpense),
        suppliesExpense: String(generated.year1.suppliesExpense),
        travelTransportationExpense: String(generated.year1.travelTransportationExpense),
        directorSalary: String(generated.year1.directorSalary),
        employeeSalary: String(generated.year1.employeeSalary),
        legalWelfareExpense: String(generated.year1.legalWelfareExpense),
        otherExpense: String(generated.year1.otherExpense),
        operatingProfit: String(generated.year1.operatingProfit),
      },
      year2: {
        sales: String(generated.year2.sales),
        costOfGoodsSold: String(generated.year2.costOfGoodsSold),
        grossProfit: String(generated.year2.grossProfit),
        sellingGeneralAdministrativeExpenses: String(generated.year2.sellingGeneralAdministrativeExpenses),
        rentUtilitiesInternet: String(generated.year2.rentUtilitiesInternet),
        advertisingExpense: String(generated.year2.advertisingExpense),
        businessConsignmentExpense: String(generated.year2.businessConsignmentExpense),
        suppliesExpense: String(generated.year2.suppliesExpense),
        travelTransportationExpense: String(generated.year2.travelTransportationExpense),
        directorSalary: String(generated.year2.directorSalary),
        employeeSalary: String(generated.year2.employeeSalary),
        legalWelfareExpense: String(generated.year2.legalWelfareExpense),
        otherExpense: String(generated.year2.otherExpense),
        operatingProfit: String(generated.year2.operatingProfit),
      },
      year3: {
        sales: String(generated.year3.sales),
        costOfGoodsSold: String(generated.year3.costOfGoodsSold),
        grossProfit: String(generated.year3.grossProfit),
        sellingGeneralAdministrativeExpenses: String(generated.year3.sellingGeneralAdministrativeExpenses),
        rentUtilitiesInternet: String(generated.year3.rentUtilitiesInternet),
        advertisingExpense: String(generated.year3.advertisingExpense),
        businessConsignmentExpense: String(generated.year3.businessConsignmentExpense),
        suppliesExpense: String(generated.year3.suppliesExpense),
        travelTransportationExpense: String(generated.year3.travelTransportationExpense),
        directorSalary: String(generated.year3.directorSalary),
        employeeSalary: String(generated.year3.employeeSalary),
        legalWelfareExpense: String(generated.year3.legalWelfareExpense),
        otherExpense: String(generated.year3.otherExpense),
        operatingProfit: String(generated.year3.operatingProfit),
      },
    });
    setStatusMessage('Finance plan generated from assumptions.');
  }

  function handleApplyIndustryPreset() {
    const preset = getFinancePresetForIndustry(industryCategory);
    setFinanceAssumptions((current) => ({
      ...current,
      costRatio: String(preset.costRatio),
      growthRateYear2: String(preset.growthRateYear2),
      growthRateYear3: String(preset.growthRateYear3),
      expenseProfile: preset.expenseProfile,
    }));
    setStatusMessage('Finance assumptions updated from business-type defaults.');
  }

  function handleResetFinanceGenerator() {
    setFinanceAssumptions(financeAssumptionsToInputs(currentCase.profitPlan.assumptions));
    setFinancialInputs(financialValuesToInputs(currentCase.profitPlan.years));
    setStatusMessage('Finance assumptions and values reset to the saved case state.');
  }

  function handleInferIndustryType() {
    const inferred = inferIndustryCategoryFromSummary(businessSummary);
    setIndustryCategory(inferred);
    setStatusMessage(inferred ? `Business type inferred as ${inferred}.` : 'No confident business type inference was found.');
  }

  async function persistCaseDraft(nextDraft: CaseDraft, successMessage: string) {
    const response = await fetch(`/api/cases/${nextDraft.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(nextDraft),
    });

    if (!response.ok) {
      throw new Error('Failed to save case draft.');
    }

    const payload = (await response.json()) as { case: CaseDraft };
    setCurrentCase(payload.case);
    setErrorMessage('');
    setStatusMessage(successMessage);
  }

  async function handleSaveApplicantSection() {
    const updatedCase = makeCurrentDraftSnapshot();

    await persistCaseDraft(updatedCase, labels.saveSuccess);
  }

  async function handleSaveExtendedSections() {
    const updatedCase = makeCurrentDraftSnapshot();

    await persistCaseDraft(updatedCase, 'Extended sections saved.');
  }

  async function handleRegenerateSection(section: DraftableSection, result?: SectionDraftResult) {
    const response = await fetch(`/api/cases/${currentCase.id}/ai/section`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ section, result, currentDraft: makeCurrentDraftSnapshot() }),
    });

    if (!response.ok) {
      throw new Error('Failed to regenerate section.');
    }

    const payload = (await response.json()) as { case: CaseDraft; usedFallback?: boolean };
    applyCaseToEditor(payload.case);
    setErrorMessage(payload.usedFallback ? 'AI provider was unavailable. A fallback draft was used.' : '');
    setStatusMessage(`${section} regenerated.`);
  }

  function getCurrentSectionText(section: DraftableSection) {
    switch (section) {
      case 'businessConcept':
        return currentCase.businessOutline.summary;
      case 'fukuokaMotivation':
        return currentCase.businessProfile.motivation;
      case 'businessOperations':
        return currentCase.businessOutline.salesMethod;
      case 'businessRole':
        return currentCase.businessProfile.role;
      case 'businessBackground':
        return currentCase.businessProfile.background;
      case 'suppliersAndCosts':
        return currentCase.businessOutline.suppliersAndCosts;
      case 'requiredResources':
        return currentCase.businessOutline.requiredResources;
      case 'profitabilityReason':
        return currentCase.businessOutline.profitabilityReason;
      case 'timeline':
        return currentCase.activitySchedule.map((row) => row.activity).join('\n');
    }
  }

  async function handlePreviewRegenerate(section: DraftableSection) {
    const response = await fetch(`/api/cases/${currentCase.id}/ai/section`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ section, previewOnly: true, currentDraft: makeCurrentDraftSnapshot() }),
    });

    if (!response.ok) {
      throw new Error('Failed to preview regenerated section.');
    }

    const payload = (await response.json()) as { suggestion: SectionDraftResult; usedFallback?: boolean };
    setErrorMessage(payload.usedFallback ? 'AI provider was unavailable. A fallback draft was used.' : '');
    setDraftPreview({
      section,
      currentText: getCurrentSectionText(section),
      suggestedText: payload.suggestion.draftText,
      unresolvedQuestions: payload.suggestion.unresolvedQuestions,
      assumedFields: payload.suggestion.assumedFields,
    });
  }

  async function handleApplyPreviewDraft() {
    if (!draftPreview) {
      return;
    }

    await handleRegenerateSection(draftPreview.section, {
      draftText: draftPreview.suggestedText,
      unresolvedQuestions: draftPreview.unresolvedQuestions,
      assumedFields: draftPreview.assumedFields,
    });
    setDraftPreview(null);
  }

  async function handleApplyAiIntake() {
    setIsApplyingIntake(true);

    const response = await fetch(`/api/cases/${currentCase.id}/ai/intake`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        transcript: intakeTranscript,
        locale,
      }),
    });

    if (!response.ok) {
      setIsApplyingIntake(false);
      throw new Error('Failed to apply AI intake.');
    }

    const payload = (await response.json()) as { case: CaseDraft; usedFallback?: boolean };
    applyCaseToEditor(payload.case);
    setIntakeTranscript('');
    setErrorMessage(payload.usedFallback ? 'AI provider was unavailable. A fallback extraction was used.' : '');
    setStatusMessage('AI intake applied to the case draft.');
    setIsApplyingIntake(false);
  }

  async function handleGenerateDraftBundle(mode: 'narrativeOnly' | 'narrativeWithFinance') {
    setIsGeneratingDraftBundle(true);

    const response = await fetch(`/api/cases/${currentCase.id}/ai/draft-bundle`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ mode, currentDraft: makeCurrentDraftSnapshot() }),
    });

    if (!response.ok) {
      setIsGeneratingDraftBundle(false);
      throw new Error('Failed to generate draft bundle.');
    }

    const payload = (await response.json()) as {
      case: CaseDraft;
      usedFallback?: boolean;
      includedFinanceAssumptions?: boolean;
    };

    applyCaseToEditor(payload.case);
    setErrorMessage(payload.usedFallback ? 'AI provider was unavailable. Fallback draft content was used.' : '');
    setStatusMessage(
      mode === 'narrativeWithFinance'
        ? 'Narrative draft and finance assumptions generated.'
        : 'Narrative draft generated.',
    );
    setIsGeneratingDraftBundle(false);
  }

  async function handlePhotoUpload(file: File | null) {
    if (!file) {
      return;
    }

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });

    const response = await fetch(`/api/cases/${currentCase.id}/photo`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fileName: file.name,
        mimeType: file.type,
        dataUrl,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to upload photo.');
    }

    const payload = (await response.json()) as { case: CaseDraft };
    applyCaseToEditor(payload.case);
    setPhotoPreviewUrl(dataUrl);
    setStatusMessage('Photo uploaded.');
  }

  async function handleRegenerateForLanguage() {
    setIsRegeneratingLanguageDraft(true);

    const persistedDraft: CaseDraft = {
      ...currentCase,
      documentLanguage,
    };

    await persistCaseDraft(persistedDraft, `Document language saved as ${documentLanguage}.`);

    const sections: DraftableSection[] = [
      'businessConcept',
      'fukuokaMotivation',
      'businessOperations',
      'businessRole',
      'businessBackground',
      'suppliersAndCosts',
      'requiredResources',
      'profitabilityReason',
      'timeline',
    ];
    let latestCase = persistedDraft;

    for (const section of sections) {
      const response = await fetch(`/api/cases/${latestCase.id}/ai/section`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ section }),
      });

      if (!response.ok) {
        setIsRegeneratingLanguageDraft(false);
        throw new Error('Failed to regenerate the selected language draft.');
      }

      const payload = (await response.json()) as { case: CaseDraft };
      latestCase = payload.case;
      applyCaseToEditor(payload.case);
    }

    setStatusMessage(`Draft regenerated in ${documentLanguage}.`);
    setIsRegeneratingLanguageDraft(false);
  }

  const regenerateSections = [
    { title: labels.resume, section: 'businessConcept' as DraftableSection },
    { title: labels.businessConcept, section: 'businessConcept' as DraftableSection },
    { title: labels.fukuokaMotivation, section: 'fukuokaMotivation' as DraftableSection },
    { title: labels.businessOperations, section: 'businessOperations' as DraftableSection },
    { title: labels.timeline, section: 'timeline' as DraftableSection },
    { title: labels.financialPlan, section: 'businessOperations' as DraftableSection },
    { title: labels.exportReview, section: 'businessConcept' as DraftableSection },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-950">{labels.title}</h1>
        <div className="mt-4 grid gap-3 text-sm text-slate-600 md:grid-cols-2">
          <div>
            <span className="font-medium text-slate-900">{labels.currentMode}: </span>
            {currentCase.generationMetadata.intakeMode}
          </div>
          <div>
            <span className="font-medium text-slate-900">{labels.currentDocumentLanguage}: </span>
            {currentCase.documentLanguage}
          </div>
          <div>
            <span className="font-medium text-slate-900">Locale: </span>
            {locale}
          </div>
        </div>
      </div>

      <SectionCard title="Case metadata">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2 text-sm font-medium text-slate-900">
            <span>Case title</span>
            <input className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => setCaseTitle(event.target.value)} value={caseTitle} />
          </label>
          <label className="space-y-2 text-sm font-medium text-slate-900">
            <span>Case status</span>
            <select className="w-full rounded-xl border border-slate-300 px-3 py-2" onChange={(event) => setCaseStatus(event.target.value as CaseDraft['caseMetadata']['status'])} value={caseStatus}>
              <option value="draft">draft</option>
              <option value="in_review">in_review</option>
              <option value="ready">ready</option>
              <option value="archived">archived</option>
            </select>
          </label>
        </div>
      </SectionCard>

      {draftPreview ? (
        <SectionCard title="AI draft preview">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 p-4">
              <div className="text-sm font-medium text-slate-900">Current</div>
              <pre className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{draftPreview.currentText || '—'}</pre>
            </div>
            <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4">
              <div className="text-sm font-medium text-emerald-900">Suggested</div>
              <pre className="mt-2 whitespace-pre-wrap text-sm text-emerald-900">{draftPreview.suggestedText || '—'}</pre>
            </div>
          </div>
          <div className="mt-4 flex gap-3">
            <button className="rounded-full bg-emerald-600 px-4 py-2 text-sm font-medium text-white" onClick={handleApplyPreviewDraft} type="button">
              Apply suggested draft
            </button>
            <button className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700" onClick={() => setDraftPreview(null)} type="button">
              Cancel preview
            </button>
          </div>
        </SectionCard>
      ) : null}

      <ApplicantMetadataSection
        labels={{
          title: labels.applicantInfo,
          basicApplicantFields: labels.basicApplicantFields,
          fullName: labels.fullName,
          nationalityOrRegion: labels.nationalityOrRegion,
          phoneNumber: labels.phoneNumber,
          currentDocumentLanguage: labels.currentDocumentLanguage,
          saveApplicantSection: labels.saveApplicantSection,
          regenerateLanguageDraft: labels.regenerateLanguageDraft,
          applicantFieldHints: labels.applicantFieldHints,
        }}
        caseValidationErrors={caseValidation.errors.form1}
        fullName={fullName}
        nameInJapanese={nameInJapanese}
        furigana={furigana}
        nationalityOrRegion={nationalityOrRegion}
        dateOfBirth={dateOfBirth}
        phoneNumber={phoneNumber}
        caseTitle={caseTitle}
        caseStatus={caseStatus}
        documentLanguage={documentLanguage}
        statusMessage={statusMessage}
        errorMessage={errorMessage}
        isRegeneratingLanguageDraft={isRegeneratingLanguageDraft}
        onFullNameChange={setFullName}
        onNameInJapaneseChange={setNameInJapanese}
        onFuriganaChange={setFurigana}
        onNationalityChange={setNationalityOrRegion}
        onDateOfBirthChange={setDateOfBirth}
        onPhoneNumberChange={setPhoneNumber}
        onCaseTitleChange={setCaseTitle}
        onCaseStatusChange={setCaseStatus}
        onDocumentLanguageChange={setDocumentLanguage}
        onSave={handleSaveApplicantSection}
        onRegenerateLanguageDraft={handleRegenerateForLanguage}
      />

      <div id="ai-intake">
      <SectionCard description={labels.aiIntakeDescription} title={labels.aiIntakeTitle}>
        <IntakeChatPanel
          actionLabel={labels.aiIntakeAction}
          disabled={isApplyingIntake}
          onAction={handleApplyAiIntake}
          onChange={setIntakeTranscript}
          promptLabel={labels.aiIntakeDescription}
          value={intakeTranscript}
        />
      </SectionCard>
      </div>

      <ResumeSection
        title={labels.resume}
        errors={caseValidation.errors.form3}
        photoPreviewUrl={photoPreviewUrl}
        specialNotes={specialNotes}
        academicRows={academicRows}
        workRows={workRows}
        qualificationRows={qualificationRows}
        onPhotoUpload={handlePhotoUpload}
        onAcademicRowsChange={setAcademicRows}
        onWorkRowsChange={setWorkRows}
        onQualificationRowsChange={setQualificationRows}
        onSpecialNotesChange={setSpecialNotes}
      />

      <BusinessFinanceSections
        businessConceptTitle={labels.businessConcept}
        fukuokaTitle={labels.fukuokaMotivation}
        operationsTitle={labels.businessOperations}
        timelineTitle={labels.timeline}
        financialTitle={labels.financialPlan}
        exportReviewTitle={labels.exportReview}
        financeHelp={{
          title: labels.financeHelpTitle,
          description: labels.financeHelpDescription,
          steps: labels.financeHelpSteps,
          note: labels.financeHelpNote,
          sections: labels.financeHelpSections,
          fieldHints: labels.financeFieldHints,
          businessFieldHints: labels.businessFieldHints,
          timelineFieldHints: labels.timelineFieldHints,
        }}
        form12Errors={caseValidation.errors.form12}
        financialErrors={financialValidation.errors}
        businessSummary={businessSummary}
        plannedFoundingDate={plannedFoundingDate}
        productsOrServices={productsOrServices}
        businessOfficeAddress={businessOfficeAddress}
        capitalInvestment={capitalInvestment}
        industryCategory={industryCategory}
        fukuokaMotivation={fukuokaMotivation}
        businessRole={businessRole}
        businessBackground={businessBackground}
        salesMethod={salesMethod}
        suppliersAndCosts={suppliersAndCosts}
        requiredResources={requiredResources}
        profitabilityReason={profitabilityReason}
        timelineRows={timelineRows}
        financialInputs={financialInputs}
        financeAssumptions={financeAssumptions}
        getFinancialExpectations={getFinancialExpectations}
        onBusinessSummaryChange={setBusinessSummary}
        onPlannedFoundingDateChange={setPlannedFoundingDate}
        onProductsOrServicesChange={setProductsOrServices}
        onBusinessOfficeAddressChange={setBusinessOfficeAddress}
        onCapitalInvestmentChange={setCapitalInvestment}
        onFukuokaMotivationChange={setFukuokaMotivation}
        onBusinessRoleChange={setBusinessRole}
        onBusinessBackgroundChange={setBusinessBackground}
        onSalesMethodChange={setSalesMethod}
        onSuppliersAndCostsChange={setSuppliersAndCosts}
        onRequiredResourcesChange={setRequiredResources}
        onProfitabilityReasonChange={setProfitabilityReason}
        onTimelineRowsChange={setTimelineRows}
        onFinancialInputChange={setFinancialInput}
        onFinanceAssumptionChange={setFinanceAssumption}
        onApplyIndustryPreset={handleApplyIndustryPreset}
        onInferIndustryType={handleInferIndustryType}
        onResetFinanceGenerator={handleResetFinanceGenerator}
        onIndustryCategoryChange={setIndustryCategory}
        onGenerateFinance={handleGenerateFinance}
        onGenerateContentDraft={() => handleGenerateDraftBundle('narrativeOnly')}
        onGenerateContentAndFinance={() => handleGenerateDraftBundle('narrativeWithFinance')}
        onSaveExtendedSections={handleSaveExtendedSections}
        statusMessage={statusMessage}
        errorMessage={errorMessage}
        unresolvedQuestions={currentCase.generationMetadata.unresolvedQuestions}
        assumedFields={currentCase.generationMetadata.assumedFields}
        isGeneratingDraftBundle={isGeneratingDraftBundle}
      />

      <div className="grid gap-4 md:grid-cols-2">
        {regenerateSections.map(({ title, section }) => (
          <SectionCard
            actionLabel="Regenerate"
            key={title}
            onAction={() => handlePreviewRegenerate(section)}
            title={title}
          >
            <p className="text-sm text-slate-600">Section shell ready for implementation.</p>
          </SectionCard>
        ))}
      </div>
    </div>
  );
}
