import type { SupportedDocumentLanguage } from '@/lib/schema/case-schema-support';

import type { DraftableSection } from '@/lib/ai/section-service';

type SectionPromptInput = {
  draftableSection: DraftableSection;
  targetLanguage: SupportedDocumentLanguage;
  unresolvedData: string[];
  structuredFacts: Record<string, string>;
};

export function buildSectionDraftingPrompt({
  draftableSection,
  targetLanguage,
  unresolvedData,
  structuredFacts,
}: SectionPromptInput) {
  return [
    `Section: ${draftableSection}`,
    `Target language: ${targetLanguage}`,
    'Draft only the requested section.',
    'Draft from partial business context when necessary.',
    'Do not rewrite official legal or consent template text.',
    'Do not invent legal identity facts or official registration details.',
    'If information is missing, return a question or placeholder instead of inventing facts.',
    `Structured facts: ${JSON.stringify(structuredFacts)}`,
    `Unresolved data: ${unresolvedData.join(', ') || 'none'}`,
  ].join('\n');
}
