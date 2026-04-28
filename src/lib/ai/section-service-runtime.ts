import type { AiClient } from '@/lib/ai/client';
import { buildSectionDraftingPrompt } from '@/lib/ai/prompts/section-drafting';
import type { SectionDraftRequest, SectionDraftResult } from '@/lib/ai/section-service';

export async function generateSectionDraft(client: AiClient, request: SectionDraftRequest): Promise<SectionDraftResult> {
  const prompt = buildSectionDraftingPrompt(request);

  return client.generateObject<SectionDraftResult>({
    systemPrompt: 'Generate editable section draft content for a visa application workflow.',
    userPrompt: prompt,
    schemaName: 'SectionDraftResult',
    schema: {
      draftText: 'string',
      unresolvedQuestions: ['string'],
      assumedFields: ['string'],
    },
  });
}
