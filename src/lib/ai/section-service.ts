import type { AppLocale } from '@/lib/i18n/config';
import { caseSchema } from '@/lib/schema/case-schema';
import type { SupportedDocumentLanguage } from '@/lib/schema/case-schema-support';
import type { CaseDraft } from '@/types/case';

export type DraftableSection =
  | 'fukuokaMotivation'
  | 'businessConcept'
  | 'businessOperations'
  | 'businessRole'
  | 'businessBackground'
  | 'suppliersAndCosts'
  | 'requiredResources'
  | 'profitabilityReason'
  | 'timeline';

export type SectionDraftResult = {
  draftText: string;
  unresolvedQuestions: string[];
  assumedFields: string[];
};

export type SectionDraftRequest = {
  draftableSection: DraftableSection;
  targetLanguage: SupportedDocumentLanguage;
  structuredFacts: Record<string, string>;
  unresolvedData: string[];
};

export function applySectionDraft(
  input: CaseDraft,
  section: DraftableSection,
  result: SectionDraftResult,
  targetLanguage: AppLocale = input.documentLanguage,
): CaseDraft {
  const nextDraft: CaseDraft = structuredClone(input);

  switch (section) {
    case 'fukuokaMotivation':
      nextDraft.businessProfile.motivation = result.draftText;
      nextDraft.localizedContent[targetLanguage].fukuokaMotivation = result.draftText;
      break;
    case 'businessConcept':
      nextDraft.businessOutline.summary = result.draftText;
      nextDraft.localizedContent[targetLanguage].businessConcept = result.draftText;
      break;
    case 'businessOperations':
      nextDraft.businessOutline.salesMethod = result.draftText;
      nextDraft.localizedContent[targetLanguage].businessOperations = result.draftText;
      break;
    case 'businessRole':
      nextDraft.businessProfile.role = result.draftText;
      nextDraft.localizedContent[targetLanguage].businessRole = result.draftText;
      break;
    case 'businessBackground':
      nextDraft.businessProfile.background = result.draftText;
      nextDraft.localizedContent[targetLanguage].businessBackground = result.draftText;
      break;
    case 'suppliersAndCosts':
      nextDraft.businessOutline.suppliersAndCosts = result.draftText;
      nextDraft.localizedContent[targetLanguage].suppliersAndCosts = result.draftText;
      break;
    case 'requiredResources':
      nextDraft.businessOutline.requiredResources = result.draftText;
      nextDraft.localizedContent[targetLanguage].requiredResources = result.draftText;
      break;
    case 'profitabilityReason':
      nextDraft.businessOutline.profitabilityReason = result.draftText;
      nextDraft.localizedContent[targetLanguage].profitabilityReason = result.draftText;
      break;
    case 'timeline':
      nextDraft.activitySchedule = [
        {
          phaseKey: 'month1',
          dateLabel: 'Month 1',
          activity: result.draftText,
          necessaryFunds: 0,
        },
      ];
      nextDraft.localizedContent[targetLanguage].timeline = [result.draftText];
      break;
  }

  nextDraft.generationMetadata.unresolvedQuestions = Array.from(
    new Set([...nextDraft.generationMetadata.unresolvedQuestions, ...result.unresolvedQuestions]),
  );
  nextDraft.generationMetadata.assumedFields = Array.from(
    new Set([...nextDraft.generationMetadata.assumedFields, ...result.assumedFields]),
  );

  return caseSchema.parse(nextDraft);
}
