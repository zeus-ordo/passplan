import type { FinanceAssumptionDraftRequest } from '@/lib/ai/finance-assumption-service';

export function buildFinanceAssumptionDraftingPrompt({
  targetLanguage,
  structuredFacts,
  unresolvedData,
}: FinanceAssumptionDraftRequest) {
  return [
    `Target language: ${targetLanguage}`,
    'Produce editable planning assumptions, not authoritative financial commitments.',
    'Use partial business context when required, and list unresolved questions when key figures need user confirmation.',
    `Structured facts: ${JSON.stringify(structuredFacts)}`,
    `Unresolved data: ${unresolvedData.join(', ') || 'none'}`,
  ].join('\n');
}
