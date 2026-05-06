import { caseSchema } from '@/lib/schema/case-schema';
import { supportedLocales, type AppLocale } from '@/lib/i18n/config';
import type { CaseDraft } from '@/types/case';

type DeepPartial<T> = T extends Array<infer U>
  ? Array<DeepPartial<U>>
  : T extends Record<string, unknown>
    ? { [K in keyof T]?: DeepPartial<T[K]> }
    : T;

export type IntakeExtraction = {
  confirmed: DeepPartial<CaseDraft>;
  assumed: DeepPartial<CaseDraft>;
  missing: string[];
};

function sanitizeTranscript(transcript: string) {
  return transcript.replace(/\s+/g, ' ').trim();
}

export function deriveIntakeExtractionFromTranscript(transcript: string): IntakeExtraction {
  const normalizedTranscript = sanitizeTranscript(transcript);
  const lowerTranscript = normalizedTranscript.toLowerCase();

  const missing: string[] = [];

  if (!/(capital|fund|budget|資本|資金)/i.test(normalizedTranscript)) {
    missing.push('capital investment');
  }

  if (!/(founded|founding date|開業|設立)/i.test(normalizedTranscript)) {
    missing.push('planned founding date');
  }

  if (!/(fukuoka|福岡)/i.test(normalizedTranscript)) {
    missing.push('reason for choosing Fukuoka');
  }

  return {
    confirmed: {},
    assumed: {
      businessProfile: {
        productsOrServices: normalizedTranscript,
        motivation: lowerTranscript.includes('fukuoka') || normalizedTranscript.includes('福岡')
          ? normalizedTranscript
          : '',
      },
      businessOutline: {
        summary: normalizedTranscript,
        salesMethod: /b2b/i.test(normalizedTranscript) ? 'B2B sales' : '',
        profitabilityReason: 'Needs user confirmation based on the intake description.',
      },
    },
    missing,
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function mergeObjects(
  target: Record<string, unknown>,
  source: Record<string, unknown>,
  path: string[] = [],
  assumedFields: string[] = [],
  options: { overwriteFilled: boolean; trackAssumptions: boolean },
): { merged: Record<string, unknown>; assumedFields: string[] } {
  const nextTarget: Record<string, unknown> = { ...target };
  const nextAssumedFields = [...assumedFields];

  for (const [key, sourceValue] of Object.entries(source)) {
    const currentPath = [...path, key];
    const targetValue = nextTarget[key];

    if (isPlainObject(sourceValue) && isPlainObject(targetValue)) {
      const nested = mergeObjects(targetValue, sourceValue, currentPath, nextAssumedFields, options);
      nextTarget[key] = nested.merged;
      nextAssumedFields.splice(0, nextAssumedFields.length, ...nested.assumedFields);
      continue;
    }

    if (sourceValue === undefined) {
      continue;
    }

    const hasExistingValue = targetValue !== '' && targetValue !== null && targetValue !== undefined;

    if (!options.overwriteFilled && hasExistingValue) {
      continue;
    }

    nextTarget[key] = sourceValue;

    if (options.trackAssumptions) {
      nextAssumedFields.push(currentPath.join('.'));
    }
  }

  return { merged: nextTarget, assumedFields: nextAssumedFields };
}

function applyLocalizedContent(draft: CaseDraft, targetLanguages: AppLocale[]) {
  for (const language of targetLanguages) {
    draft.localizedContent[language].businessConcept = draft.businessOutline.summary;
    draft.localizedContent[language].fukuokaMotivation = draft.businessProfile.motivation;
    draft.localizedContent[language].businessOperations = draft.businessOutline.salesMethod;
    draft.localizedContent[language].businessRole = draft.businessProfile.role;
    draft.localizedContent[language].businessBackground = draft.businessProfile.background;
    draft.localizedContent[language].suppliersAndCosts = draft.businessOutline.suppliersAndCosts;
    draft.localizedContent[language].requiredResources = draft.businessOutline.requiredResources;
    draft.localizedContent[language].profitabilityReason = draft.businessOutline.profitabilityReason;
    draft.localizedContent[language].timeline = draft.activitySchedule.map((row) => row.activity);
  }
}

export function mergeIntakeExtraction(
  existingDraft: CaseDraft,
  extraction: IntakeExtraction,
  targetLanguages: AppLocale[] = [existingDraft.documentLanguage],
): CaseDraft {
  const confirmedMerge = mergeObjects(existingDraft as Record<string, unknown>, extraction.confirmed as Record<string, unknown>, [], [], {
    overwriteFilled: false,
    trackAssumptions: false,
  });
  const assumedMerge = mergeObjects(confirmedMerge.merged, extraction.assumed as Record<string, unknown>, [], [], {
    overwriteFilled: false,
    trackAssumptions: true,
  });
  const mergedDraft = caseSchema.parse(assumedMerge.merged);

  const nextDraft = caseSchema.parse({
    ...mergedDraft,
    generationMetadata: {
      ...mergedDraft.generationMetadata,
      unresolvedQuestions: Array.from(new Set([...mergedDraft.generationMetadata.unresolvedQuestions, ...extraction.missing])),
      assumedFields: Array.from(new Set([...mergedDraft.generationMetadata.assumedFields, ...assumedMerge.assumedFields])),
    },
  });

  applyLocalizedContent(nextDraft, targetLanguages.filter((language) => supportedLocales.includes(language)));

  return caseSchema.parse(nextDraft);
}
