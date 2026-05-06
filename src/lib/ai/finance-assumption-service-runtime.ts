import type { AiClient } from '@/lib/ai/client';
import { buildFinanceAssumptionDraftingPrompt } from '@/lib/ai/prompts/finance-assumption-drafting';

import type { FinanceAssumptionDraftRequest, FinanceAssumptionDraftResult } from '@/lib/ai/finance-assumption-service';

export async function generateFinanceAssumptionDraft(
  client: AiClient,
  request: FinanceAssumptionDraftRequest,
): Promise<FinanceAssumptionDraftResult> {
  const prompt = buildFinanceAssumptionDraftingPrompt(request);

  return client.generateObject<FinanceAssumptionDraftResult>({
    systemPrompt: 'Generate editable finance assumptions for a visa business plan workflow.',
    userPrompt: prompt,
    schemaName: 'FinanceAssumptionDraftResult',
    schema: {
      assumptions: {
        year1Revenue: 'number',
        costRatio: 'number',
        fullTimeHeadcount: 'number',
        partTimeHeadcount: 'number',
        annualFullTimeCostPerPerson: 'number',
        annualPartTimeCostPerPerson: 'number',
        growthRateYear2: 'number',
        growthRateYear3: 'number',
        expenseProfile: 'string',
      },
      unresolvedQuestions: ['string'],
      assumedFields: ['string'],
    },
  });
}
