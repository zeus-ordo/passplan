import type { RepeatableRow } from '@/components/forms/repeatable-table-field';
import type { FinanceAssumptions } from '@/lib/finance/generator';
import type { CaseDraft } from '@/types/case';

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
    year1: Object.fromEntries(Object.entries(values.year1).filter(([key]) => key !== 'profitAfterTaxes').map(([key, value]) => [key, String(value)])),
    year2: Object.fromEntries(Object.entries(values.year2).filter(([key]) => key !== 'profitAfterTaxes').map(([key, value]) => [key, String(value)])),
    year3: Object.fromEntries(Object.entries(values.year3).filter(([key]) => key !== 'profitAfterTaxes').map(([key, value]) => [key, String(value)])),
  } as Record<'year1' | 'year2' | 'year3', Record<string, string>>;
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

export function getEditorDraftStateFromCase(input: CaseDraft) {
  return {
    fullName: input.applicantProfile.fullName,
    caseTitle: input.caseMetadata.title,
    caseStatus: input.caseMetadata.status,
    nameInJapanese: input.applicantProfile.nameInJapanese,
    furigana: input.applicantProfile.furigana,
    dateOfBirth: input.applicantProfile.dateOfBirth,
    nationalityOrRegion: input.applicantProfile.nationalityOrRegion,
    phoneNumber: input.contactInfo.phoneNumber,
    academicRows: historyRowsToUiRows(input.resume.academicHistory),
    workRows: historyRowsToUiRows(input.resume.workHistory),
    qualificationRows: historyRowsToUiRows(input.resume.qualifications),
    specialNotes: input.resume.specialNotes,
    businessSummary: input.businessOutline.summary,
    fukuokaMotivation: input.businessProfile.motivation,
    businessRole: input.businessProfile.role,
    businessBackground: input.businessProfile.background,
    plannedFoundingDate: input.businessProfile.plannedFoundingDate,
    productsOrServices: input.businessProfile.productsOrServices,
    businessOfficeAddress: input.addressInfo.businessOfficeAddress,
    capitalInvestment: String(input.businessProfile.capitalInvestment),
    industryCategory: input.businessProfile.industryCategory,
    salesMethod: input.businessOutline.salesMethod,
    suppliersAndCosts: input.businessOutline.suppliersAndCosts,
    requiredResources: input.businessOutline.requiredResources,
    profitabilityReason: input.businessOutline.profitabilityReason,
    timelineRows: scheduleRowsToUiRows(input.activitySchedule),
    financialInputs: financialValuesToInputs(input.profitPlan.years),
    financeAssumptions: financeAssumptionsToInputs(input.profitPlan.assumptions),
    documentLanguage: input.documentLanguage,
    photoPreviewUrl: input.resume.photoAsset ? `file://${input.resume.photoAsset.storagePath}` : '',
  };
}

export type EditorDraftState = ReturnType<typeof getEditorDraftStateFromCase>;

export function buildCaseDraftFromEditorState(baseCase: CaseDraft, state: EditorDraftState): CaseDraft {
  const nextDraft: CaseDraft = {
    ...baseCase,
    applicantProfile: {
      ...baseCase.applicantProfile,
      fullName: state.fullName,
      nameInJapanese: state.nameInJapanese,
      furigana: state.furigana,
      dateOfBirth: state.dateOfBirth,
      nationalityOrRegion: state.nationalityOrRegion,
    },
    contactInfo: {
      ...baseCase.contactInfo,
      phoneNumber: state.phoneNumber,
    },
    addressInfo: {
      ...baseCase.addressInfo,
      businessOfficeAddress: state.businessOfficeAddress,
    },
    resume: {
      ...baseCase.resume,
      academicHistory: uiRowsToHistory(state.academicRows),
      workHistory: uiRowsToHistory(state.workRows),
      qualifications: uiRowsToHistory(state.qualificationRows),
      specialNotes: state.specialNotes,
    },
    businessProfile: {
      ...baseCase.businessProfile,
      motivation: state.fukuokaMotivation,
      role: state.businessRole,
      background: state.businessBackground,
      plannedFoundingDate: state.plannedFoundingDate,
      productsOrServices: state.productsOrServices,
      capitalInvestment: Number(state.capitalInvestment) || 0,
      industryCategory: state.industryCategory,
    },
    businessOutline: {
      ...baseCase.businessOutline,
      summary: state.businessSummary,
      salesMethod: state.salesMethod,
      suppliersAndCosts: state.suppliersAndCosts,
      requiredResources: state.requiredResources,
      profitabilityReason: state.profitabilityReason,
    },
    activitySchedule: uiRowsToSchedule(state.timelineRows),
    profitPlan: {
      ...baseCase.profitPlan,
      assumptions: {
        year1Revenue: Number(state.financeAssumptions.year1Revenue) || 0,
        costRatio: Number(state.financeAssumptions.costRatio) || 0,
        fullTimeHeadcount: Number(state.financeAssumptions.fullTimeHeadcount) || 0,
        partTimeHeadcount: Number(state.financeAssumptions.partTimeHeadcount) || 0,
        annualFullTimeCostPerPerson: Number(state.financeAssumptions.annualFullTimeCostPerPerson) || 0,
        annualPartTimeCostPerPerson: Number(state.financeAssumptions.annualPartTimeCostPerPerson) || 0,
        growthRateYear2: Number(state.financeAssumptions.growthRateYear2) || 0,
        growthRateYear3: Number(state.financeAssumptions.growthRateYear3) || 0,
        expenseProfile: state.financeAssumptions.expenseProfile as FinanceAssumptions['expenseProfile'],
      },
      years: {
        ...baseCase.profitPlan.years,
        year1: {
          ...baseCase.profitPlan.years.year1,
          sales: Number(state.financialInputs.year1.sales) || 0,
          costOfGoodsSold: Number(state.financialInputs.year1.costOfGoodsSold) || 0,
          grossProfit: Number(state.financialInputs.year1.grossProfit) || 0,
          sellingGeneralAdministrativeExpenses: Number(state.financialInputs.year1.sellingGeneralAdministrativeExpenses) || 0,
          rentUtilitiesInternet: Number(state.financialInputs.year1.rentUtilitiesInternet) || 0,
          advertisingExpense: Number(state.financialInputs.year1.advertisingExpense) || 0,
          businessConsignmentExpense: Number(state.financialInputs.year1.businessConsignmentExpense) || 0,
          suppliesExpense: Number(state.financialInputs.year1.suppliesExpense) || 0,
          travelTransportationExpense: Number(state.financialInputs.year1.travelTransportationExpense) || 0,
          directorSalary: Number(state.financialInputs.year1.directorSalary) || 0,
          employeeSalary: Number(state.financialInputs.year1.employeeSalary) || 0,
          legalWelfareExpense: Number(state.financialInputs.year1.legalWelfareExpense) || 0,
          otherExpense: Number(state.financialInputs.year1.otherExpense) || 0,
          operatingProfit: Number(state.financialInputs.year1.operatingProfit) || 0,
        },
        year2: {
          ...baseCase.profitPlan.years.year2,
          sales: Number(state.financialInputs.year2.sales) || 0,
          costOfGoodsSold: Number(state.financialInputs.year2.costOfGoodsSold) || 0,
          grossProfit: Number(state.financialInputs.year2.grossProfit) || 0,
          sellingGeneralAdministrativeExpenses: Number(state.financialInputs.year2.sellingGeneralAdministrativeExpenses) || 0,
          rentUtilitiesInternet: Number(state.financialInputs.year2.rentUtilitiesInternet) || 0,
          advertisingExpense: Number(state.financialInputs.year2.advertisingExpense) || 0,
          businessConsignmentExpense: Number(state.financialInputs.year2.businessConsignmentExpense) || 0,
          suppliesExpense: Number(state.financialInputs.year2.suppliesExpense) || 0,
          travelTransportationExpense: Number(state.financialInputs.year2.travelTransportationExpense) || 0,
          directorSalary: Number(state.financialInputs.year2.directorSalary) || 0,
          employeeSalary: Number(state.financialInputs.year2.employeeSalary) || 0,
          legalWelfareExpense: Number(state.financialInputs.year2.legalWelfareExpense) || 0,
          otherExpense: Number(state.financialInputs.year2.otherExpense) || 0,
          operatingProfit: Number(state.financialInputs.year2.operatingProfit) || 0,
        },
        year3: {
          ...baseCase.profitPlan.years.year3,
          sales: Number(state.financialInputs.year3.sales) || 0,
          costOfGoodsSold: Number(state.financialInputs.year3.costOfGoodsSold) || 0,
          grossProfit: Number(state.financialInputs.year3.grossProfit) || 0,
          sellingGeneralAdministrativeExpenses: Number(state.financialInputs.year3.sellingGeneralAdministrativeExpenses) || 0,
          rentUtilitiesInternet: Number(state.financialInputs.year3.rentUtilitiesInternet) || 0,
          advertisingExpense: Number(state.financialInputs.year3.advertisingExpense) || 0,
          businessConsignmentExpense: Number(state.financialInputs.year3.businessConsignmentExpense) || 0,
          suppliesExpense: Number(state.financialInputs.year3.suppliesExpense) || 0,
          travelTransportationExpense: Number(state.financialInputs.year3.travelTransportationExpense) || 0,
          directorSalary: Number(state.financialInputs.year3.directorSalary) || 0,
          employeeSalary: Number(state.financialInputs.year3.employeeSalary) || 0,
          legalWelfareExpense: Number(state.financialInputs.year3.legalWelfareExpense) || 0,
          otherExpense: Number(state.financialInputs.year3.otherExpense) || 0,
          operatingProfit: Number(state.financialInputs.year3.operatingProfit) || 0,
        },
      },
    },
    caseMetadata: {
      ...baseCase.caseMetadata,
      title: state.caseTitle,
      status: state.caseStatus,
    },
    documentLanguage: state.documentLanguage,
  };

  nextDraft.localizedContent[state.documentLanguage].businessConcept = state.businessSummary;
  nextDraft.localizedContent[state.documentLanguage].fukuokaMotivation = state.fukuokaMotivation;
  nextDraft.localizedContent[state.documentLanguage].businessOperations = state.salesMethod;
  nextDraft.localizedContent[state.documentLanguage].businessRole = state.businessRole;
  nextDraft.localizedContent[state.documentLanguage].businessBackground = state.businessBackground;
  nextDraft.localizedContent[state.documentLanguage].suppliersAndCosts = state.suppliersAndCosts;
  nextDraft.localizedContent[state.documentLanguage].requiredResources = state.requiredResources;
  nextDraft.localizedContent[state.documentLanguage].profitabilityReason = state.profitabilityReason;
  nextDraft.localizedContent[state.documentLanguage].timeline = nextDraft.activitySchedule.map((row) => row.activity);

  return nextDraft;
}
