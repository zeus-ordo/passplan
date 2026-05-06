import { caseSchema } from '@/lib/schema/case-schema';
import type { SupportedDocumentLanguage } from '@/lib/schema/case-schema-support';
import type { CaseDraft } from '@/types/case';

import type { FinanceAssumptions } from '@/lib/finance/generator';

export type FinanceAssumptionDraftRequest = {
  targetLanguage: SupportedDocumentLanguage;
  structuredFacts: Record<string, string>;
  unresolvedData: string[];
};

export type FinanceAssumptionDraftResult = {
  assumptions: FinanceAssumptions;
  unresolvedQuestions: string[];
  assumedFields: string[];
};

function shouldPreserveExistingValue(value: FinanceAssumptions[keyof FinanceAssumptions]) {
  if (typeof value === 'number') {
    return value !== 0;
  }

  return value !== 'standard';
}

export function applyFinanceAssumptionDraft(input: CaseDraft, result: FinanceAssumptionDraftResult): CaseDraft {
  const nextDraft = structuredClone(input);
  const currentAssumptions = nextDraft.profitPlan.assumptions;

  if (!shouldPreserveExistingValue(currentAssumptions.year1Revenue)) currentAssumptions.year1Revenue = result.assumptions.year1Revenue;
  if (!shouldPreserveExistingValue(currentAssumptions.costRatio)) currentAssumptions.costRatio = result.assumptions.costRatio;
  if (!shouldPreserveExistingValue(currentAssumptions.fullTimeHeadcount)) currentAssumptions.fullTimeHeadcount = result.assumptions.fullTimeHeadcount;
  if (!shouldPreserveExistingValue(currentAssumptions.partTimeHeadcount)) currentAssumptions.partTimeHeadcount = result.assumptions.partTimeHeadcount;
  if (!shouldPreserveExistingValue(currentAssumptions.annualFullTimeCostPerPerson)) currentAssumptions.annualFullTimeCostPerPerson = result.assumptions.annualFullTimeCostPerPerson;
  if (!shouldPreserveExistingValue(currentAssumptions.annualPartTimeCostPerPerson)) currentAssumptions.annualPartTimeCostPerPerson = result.assumptions.annualPartTimeCostPerPerson;
  if (!shouldPreserveExistingValue(currentAssumptions.growthRateYear2)) currentAssumptions.growthRateYear2 = result.assumptions.growthRateYear2;
  if (!shouldPreserveExistingValue(currentAssumptions.growthRateYear3)) currentAssumptions.growthRateYear3 = result.assumptions.growthRateYear3;
  if (!shouldPreserveExistingValue(currentAssumptions.expenseProfile)) currentAssumptions.expenseProfile = result.assumptions.expenseProfile;

  nextDraft.generationMetadata.unresolvedQuestions = Array.from(
    new Set([...nextDraft.generationMetadata.unresolvedQuestions, ...result.unresolvedQuestions]),
  );
  nextDraft.generationMetadata.assumedFields = Array.from(
    new Set([...nextDraft.generationMetadata.assumedFields, ...result.assumedFields]),
  );

  return caseSchema.parse(nextDraft);
}
