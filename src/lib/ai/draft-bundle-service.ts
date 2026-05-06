import { applyFinanceAssumptionDraft, type FinanceAssumptionDraftRequest, type FinanceAssumptionDraftResult } from '@/lib/ai/finance-assumption-service';
import { applySectionDraft, type DraftableSection, type SectionDraftRequest, type SectionDraftResult } from '@/lib/ai/section-service';
import { generateThreeYearFinancePlan } from '@/lib/finance/generator';
import type { SupportedDocumentLanguage } from '@/lib/schema/case-schema-support';
import type { CaseDraft } from '@/types/case';

export type DraftBundleMode = 'narrativeOnly' | 'narrativeWithFinance';

export type DraftBundleRequest = {
  mode: DraftBundleMode;
  targetLanguage: SupportedDocumentLanguage;
};

export type DraftBundleDependencies = {
  generateSectionDraft: (request: SectionDraftRequest) => Promise<SectionDraftResult>;
  generateFinanceAssumptionDraft: (request: FinanceAssumptionDraftRequest) => Promise<FinanceAssumptionDraftResult>;
};

export type DraftBundleResult = {
  draft: CaseDraft;
  generatedSections: DraftableSection[];
  includedFinanceAssumptions: boolean;
};

const narrativeSections: DraftableSection[] = [
  'fukuokaMotivation',
  'businessConcept',
  'businessOperations',
  'businessRole',
  'businessBackground',
  'suppliersAndCosts',
  'requiredResources',
  'profitabilityReason',
  'timeline',
];

function withProfitAfterTaxes<TYear extends { operatingProfit: number }>(year: TYear) {
  return {
    ...year,
    profitAfterTaxes: year.operatingProfit,
  };
}

function buildStructuredFacts(draft: CaseDraft) {
  return {
    businessSummary: draft.businessOutline.summary,
    productsOrServices: draft.businessProfile.productsOrServices,
    plannedFoundingDate: draft.businessProfile.plannedFoundingDate,
    salesMethod: draft.businessOutline.salesMethod,
    businessOfficeAddress: draft.addressInfo.businessOfficeAddress,
    capitalInvestment: String(draft.businessProfile.capitalInvestment),
  };
}

function buildUnresolvedData(draft: CaseDraft) {
  const unresolved = [...draft.generationMetadata.unresolvedQuestions];

  if (!draft.applicantProfile.fullName) unresolved.push('applicant full name');
  if (!draft.addressInfo.businessOfficeAddress) unresolved.push('business office address');
  if (!draft.businessProfile.plannedFoundingDate) unresolved.push('planned founding date');
  if (!draft.businessProfile.capitalInvestment) unresolved.push('capital investment');

  return Array.from(new Set(unresolved));
}

function hasExistingNarrativeValue(draft: CaseDraft, section: DraftableSection) {
  switch (section) {
    case 'fukuokaMotivation':
      return draft.businessProfile.motivation.trim() !== '';
    case 'businessConcept':
      return draft.businessOutline.summary.trim() !== '';
    case 'businessOperations':
      return draft.businessOutline.salesMethod.trim() !== '';
    case 'businessRole':
      return draft.businessProfile.role.trim() !== '';
    case 'businessBackground':
      return draft.businessProfile.background.trim() !== '';
    case 'suppliersAndCosts':
      return draft.businessOutline.suppliersAndCosts.trim() !== '';
    case 'requiredResources':
      return draft.businessOutline.requiredResources.trim() !== '';
    case 'profitabilityReason':
      return draft.businessOutline.profitabilityReason.trim() !== '';
    case 'timeline':
      return draft.activitySchedule.length > 0;
  }
}

export async function executeDraftBundle(
  input: CaseDraft,
  request: DraftBundleRequest,
  dependencies: DraftBundleDependencies,
): Promise<DraftBundleResult> {
  let nextDraft = structuredClone(input);
  const generatedSections: DraftableSection[] = [];

  for (const section of narrativeSections) {
    if (hasExistingNarrativeValue(nextDraft, section)) {
      continue;
    }

    const result = await dependencies.generateSectionDraft({
      draftableSection: section,
      targetLanguage: request.targetLanguage,
      structuredFacts: buildStructuredFacts(nextDraft),
      unresolvedData: buildUnresolvedData(nextDraft),
    });

    nextDraft = applySectionDraft(nextDraft, section, result, request.targetLanguage);
    generatedSections.push(section);
  }

  let includedFinanceAssumptions = false;

  if (request.mode === 'narrativeWithFinance') {
    const financeResult = await dependencies.generateFinanceAssumptionDraft({
      targetLanguage: request.targetLanguage,
      structuredFacts: buildStructuredFacts(nextDraft),
      unresolvedData: buildUnresolvedData(nextDraft),
    });
    nextDraft = applyFinanceAssumptionDraft(nextDraft, financeResult);
    const generatedPlan = generateThreeYearFinancePlan(nextDraft.profitPlan.assumptions);
    nextDraft.profitPlan.years = {
      year1: withProfitAfterTaxes(generatedPlan.year1),
      year2: withProfitAfterTaxes(generatedPlan.year2),
      year3: withProfitAfterTaxes(generatedPlan.year3),
    };
    includedFinanceAssumptions = true;
  }

  return {
    draft: nextDraft,
    generatedSections,
    includedFinanceAssumptions,
  };
}
