import { describe, expect, it } from 'vitest';

import { createEmptyCaseDraft } from '@/lib/schema/case-schema';
import { buildSectionDraftingPrompt } from '@/lib/ai/prompts/section-drafting';
import { applySectionDraft, type DraftableSection } from '@/lib/ai/section-service';

describe('section drafting service', () => {
  it('drafts Fukuoka motivation in the target language slot', () => {
    const draft = createEmptyCaseDraft();
    const updated = applySectionDraft(draft, 'fukuokaMotivation', {
      draftText: '福岡市は国際展開と物流連携の拠点として適しています。',
      unresolvedQuestions: [],
      assumedFields: [],
    });

    expect(updated.businessProfile.motivation).toContain('福岡市');
  });

  it('drafts business outline from structured facts', () => {
    const draft = createEmptyCaseDraft();
    const updated = applySectionDraft(draft, 'businessConcept', {
      draftText: 'The business will support small wellness brands entering the Japanese market.',
      unresolvedQuestions: [],
      assumedFields: [],
    });

    expect(updated.businessOutline.summary).toContain('wellness brands');
  });

  it('returns placeholders and unresolved questions instead of invented hard facts', () => {
    const prompt = buildSectionDraftingPrompt({
      draftableSection: 'businessOperations',
      targetLanguage: 'en',
      unresolvedData: ['planned supplier name'],
      structuredFacts: {
        product: 'cross-border logistics support',
      },
    });

    expect(prompt).toContain('If information is missing, return a question or placeholder instead of inventing facts.');
    expect(prompt).toContain('planned supplier name');
  });

  it('supports regenerate for a single section only', () => {
    const section: DraftableSection = 'timeline';
    const draft = createEmptyCaseDraft();
    const updated = applySectionDraft(draft, section, {
      draftText: 'Month 1: confirm office lease and supplier onboarding.',
      unresolvedQuestions: [],
      assumedFields: [],
    });

    expect(updated.businessOutline.summary).toBe('');
    expect(updated.activitySchedule[0]?.activity).toContain('Month 1');
  });

  it('writes a regenerated section into the targeted language slot', () => {
    const draft = createEmptyCaseDraft();
    const updated = applySectionDraft(
      draft,
      'businessConcept',
      {
        draftText: 'Japanese business concept draft',
        unresolvedQuestions: [],
        assumedFields: [],
      },
      'ja',
    );

    expect(updated.localizedContent.ja.businessConcept).toBe('Japanese business concept draft');
  });
});
