import { describe, expect, it } from 'vitest';

import { AiClient } from '@/lib/ai/client';
import { applyFinanceAssumptionDraft } from '@/lib/ai/finance-assumption-service';
import { buildFinanceAssumptionDraftingPrompt } from '@/lib/ai/prompts/finance-assumption-drafting';
import { generateFinanceAssumptionDraft } from '@/lib/ai/finance-assumption-service-runtime';
import { createEmptyCaseDraft } from '@/lib/schema/case-schema';

describe('finance assumption drafting service', () => {
  it('applies finance assumptions and tracks metadata', () => {
    const draft = createEmptyCaseDraft();

    const updated = applyFinanceAssumptionDraft(draft, {
      assumptions: {
        year1Revenue: 12000000,
        costRatio: 0.32,
        fullTimeHeadcount: 2,
        partTimeHeadcount: 1,
        annualFullTimeCostPerPerson: 4200000,
        annualPartTimeCostPerPerson: 1200000,
        growthRateYear2: 0.2,
        growthRateYear3: 0.15,
        expenseProfile: 'standard',
      },
      unresolvedQuestions: ['exact warehouse budget'],
      assumedFields: ['profitPlan.assumptions.year1Revenue'],
    });

    expect(updated.profitPlan.assumptions.year1Revenue).toBe(12000000);
    expect(updated.profitPlan.assumptions.costRatio).toBe(0.32);
    expect(updated.generationMetadata.unresolvedQuestions).toContain('exact warehouse budget');
    expect(updated.generationMetadata.assumedFields).toContain('profitPlan.assumptions.year1Revenue');
  });

  it('preserves existing non-zero finance assumptions by default', () => {
    const draft = createEmptyCaseDraft();
    draft.profitPlan.assumptions.year1Revenue = 9000000;

    const updated = applyFinanceAssumptionDraft(draft, {
      assumptions: {
        year1Revenue: 12000000,
        costRatio: 0.32,
        fullTimeHeadcount: 2,
        partTimeHeadcount: 1,
        annualFullTimeCostPerPerson: 4200000,
        annualPartTimeCostPerPerson: 1200000,
        growthRateYear2: 0.2,
        growthRateYear3: 0.15,
        expenseProfile: 'standard',
      },
      unresolvedQuestions: [],
      assumedFields: [],
    });

    expect(updated.profitPlan.assumptions.year1Revenue).toBe(9000000);
  });

  it('builds a finance prompt from partial business context', () => {
    const prompt = buildFinanceAssumptionDraftingPrompt({
      targetLanguage: 'en',
      structuredFacts: {
        businessSummary: 'Cross-border market entry support for wellness brands in Fukuoka.',
        salesMethod: 'B2B consulting and logistics coordination',
      },
      unresolvedData: ['confirmed starting capital'],
    });

    expect(prompt).toContain('Cross-border market entry support');
    expect(prompt).toContain('Produce editable planning assumptions, not authoritative financial commitments.');
    expect(prompt).toContain('confirmed starting capital');
  });

  it('uses the AI client to generate a finance assumption draft', async () => {
    const client = new AiClient({
      async generateObject<TResponse>() {
        return {
          assumptions: {
            year1Revenue: 8000000,
            costRatio: 0.28,
            fullTimeHeadcount: 1,
            partTimeHeadcount: 1,
            annualFullTimeCostPerPerson: 3600000,
            annualPartTimeCostPerPerson: 1000000,
            growthRateYear2: 0.18,
            growthRateYear3: 0.12,
            expenseProfile: 'lean',
          },
          unresolvedQuestions: ['local rent estimate'],
          assumedFields: ['profitPlan.assumptions.costRatio'],
        } as TResponse;
      },
    });

    const result = await generateFinanceAssumptionDraft(client, {
      targetLanguage: 'en',
      structuredFacts: {
        businessSummary: 'Subscription support for overseas consumer brands entering Japan.',
      },
      unresolvedData: ['local rent estimate'],
    });

    expect(result.assumptions.expenseProfile).toBe('lean');
    expect(result.unresolvedQuestions).toContain('local rent estimate');
  });
});
