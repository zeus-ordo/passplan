import type { AppLocale } from '@/lib/i18n/config';
import type { CaseDraft } from '@/types/case';

export function resolveDraftForLanguage(input: CaseDraft, language: AppLocale): CaseDraft {
  const localized = input.localizedContent[language];
  const nextDraft: CaseDraft = structuredClone(input);

  nextDraft.documentLanguage = language;
  nextDraft.businessOutline.summary = localized.businessConcept || nextDraft.businessOutline.summary;
  nextDraft.businessProfile.motivation = localized.fukuokaMotivation || nextDraft.businessProfile.motivation;
  nextDraft.businessOutline.salesMethod = localized.businessOperations || nextDraft.businessOutline.salesMethod;

  if (localized.timeline.length > 0) {
    nextDraft.activitySchedule = localized.timeline.map((activity, index) => ({
      phaseKey: `localized-${index + 1}`,
      dateLabel: `Localized ${index + 1}`,
      activity,
      necessaryFunds: 0,
    }));
  }

  return nextDraft;
}
