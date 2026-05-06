import { describe, expect, it } from 'vitest';

import { resolveDraftForLanguage } from '@/lib/documents/localized-draft';
import { createEmptyCaseDraft } from '@/lib/schema/case-schema';

describe('localized draft', () => {
  it('applies expanded localized narrative fields for the selected language', () => {
    const draft = createEmptyCaseDraft();
    draft.localizedContent.en.businessConcept = 'English concept';
    draft.localizedContent.en.fukuokaMotivation = 'English motivation';
    draft.localizedContent.en.businessOperations = 'English operations';
    draft.localizedContent.en.businessRole = 'English role';
    draft.localizedContent.en.businessBackground = 'English background';
    draft.localizedContent.en.suppliersAndCosts = 'English suppliers';
    draft.localizedContent.en.requiredResources = 'English resources';
    draft.localizedContent.en.profitabilityReason = 'English profitability';

    const localized = resolveDraftForLanguage(draft, 'en');

    expect(localized.businessOutline.summary).toBe('English concept');
    expect(localized.businessProfile.role).toBe('English role');
    expect(localized.businessProfile.background).toBe('English background');
    expect(localized.businessOutline.suppliersAndCosts).toBe('English suppliers');
    expect(localized.businessOutline.requiredResources).toBe('English resources');
    expect(localized.businessOutline.profitabilityReason).toBe('English profitability');
  });
});
