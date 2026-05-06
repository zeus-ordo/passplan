import { describe, expect, it } from 'vitest';

import { executeDraftBundle } from '@/lib/ai/draft-bundle-service';
import { createEmptyCaseDraft } from '@/lib/schema/case-schema';

describe('draft bundle service', () => {
  it('generates a narrative-only bundle across blank narrative fields', async () => {
    const draft = createEmptyCaseDraft();
    draft.businessOutline.summary = 'A Fukuoka-based cross-border support studio for wellness brands.';

    const result = await executeDraftBundle(
      draft,
      { mode: 'narrativeOnly', targetLanguage: 'en' },
      {
        async generateSectionDraft(request) {
          return {
            draftText: `generated:${request.draftableSection}`,
            unresolvedQuestions: [`missing:${request.draftableSection}`],
            assumedFields: [`section:${request.draftableSection}`],
          };
        },
        async generateFinanceAssumptionDraft() {
          throw new Error('should not generate finance assumptions in narrativeOnly mode');
        },
      },
    );

    expect(result.draft.businessProfile.motivation).toBe('generated:fukuokaMotivation');
    expect(result.draft.businessProfile.role).toBe('generated:businessRole');
    expect(result.draft.businessOutline.requiredResources).toBe('generated:requiredResources');
    expect(result.generatedSections).toContain('profitabilityReason');
    expect(result.includedFinanceAssumptions).toBe(false);
  });

  it('does not overwrite non-empty narrative fields that the user already filled', async () => {
    const draft = createEmptyCaseDraft();
    draft.businessProfile.motivation = 'Existing motivation';
    draft.businessOutline.summary = 'Business summary already provided';

    const result = await executeDraftBundle(
      draft,
      { mode: 'narrativeOnly', targetLanguage: 'en' },
      {
        async generateSectionDraft(request) {
          return {
            draftText: `generated:${request.draftableSection}`,
            unresolvedQuestions: [],
            assumedFields: [],
          };
        },
        async generateFinanceAssumptionDraft() {
          throw new Error('should not generate finance assumptions in narrativeOnly mode');
        },
      },
    );

    expect(result.draft.businessProfile.motivation).toBe('Existing motivation');
    expect(result.draft.businessOutline.summary).toBe('Business summary already provided');
  });

  it('adds finance assumptions when requested', async () => {
    const draft = createEmptyCaseDraft();
    draft.businessOutline.summary = 'Cross-border launch support for overseas consumer brands.';

    const result = await executeDraftBundle(
      draft,
      { mode: 'narrativeWithFinance', targetLanguage: 'en' },
      {
        async generateSectionDraft(request) {
          return {
            draftText: `generated:${request.draftableSection}`,
            unresolvedQuestions: [],
            assumedFields: [],
          };
        },
        async generateFinanceAssumptionDraft() {
          return {
            assumptions: {
              year1Revenue: 7000000,
              costRatio: 0.25,
              fullTimeHeadcount: 1,
              partTimeHeadcount: 1,
              annualFullTimeCostPerPerson: 3200000,
              annualPartTimeCostPerPerson: 900000,
              growthRateYear2: 0.18,
              growthRateYear3: 0.12,
              expenseProfile: 'lean',
            },
            unresolvedQuestions: ['actual office lease cost'],
            assumedFields: ['profitPlan.assumptions.year1Revenue'],
          };
        },
      },
    );

    expect(result.draft.profitPlan.assumptions.year1Revenue).toBe(7000000);
    expect(result.draft.profitPlan.assumptions.expenseProfile).toBe('lean');
    expect(result.draft.profitPlan.years.year1.sales).toBe(7000000);
    expect(result.includedFinanceAssumptions).toBe(true);
    expect(result.draft.generationMetadata.unresolvedQuestions).toContain('actual office lease cost');
  });
});
