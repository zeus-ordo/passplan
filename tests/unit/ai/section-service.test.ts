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

  it('supports broader narrative drafting targets', () => {
    const draft = createEmptyCaseDraft();

    const roleDraft = applySectionDraft(draft, 'businessRole', {
      draftText: 'The founder will lead partnerships and market-entry execution.',
      unresolvedQuestions: [],
      assumedFields: [],
    });
    expect(roleDraft.businessProfile.role).toContain('partnerships');

    const backgroundDraft = applySectionDraft(draft, 'businessBackground', {
      draftText: 'The founder has prior experience supporting cross-border retail brands.',
      unresolvedQuestions: [],
      assumedFields: [],
    });
    expect(backgroundDraft.businessProfile.background).toContain('cross-border');

    const suppliersDraft = applySectionDraft(draft, 'suppliersAndCosts', {
      draftText: 'The company will source packaging from local vendors and logistics from third-party carriers.',
      unresolvedQuestions: [],
      assumedFields: [],
    });
    expect(suppliersDraft.businessOutline.suppliersAndCosts).toContain('local vendors');

    const resourcesDraft = applySectionDraft(draft, 'requiredResources', {
      draftText: 'The venture needs a small office, bilingual staff, and regional distribution partners.',
      unresolvedQuestions: [],
      assumedFields: [],
    });
    expect(resourcesDraft.businessOutline.requiredResources).toContain('bilingual staff');

    const profitabilityDraft = applySectionDraft(draft, 'profitabilityReason', {
      draftText: 'The business earns recurring margin from retained export support and fulfillment coordination.',
      unresolvedQuestions: [],
      assumedFields: [],
    });
    expect(profitabilityDraft.businessOutline.profitabilityReason).toContain('recurring margin');
  });

  it('applies narrative drafts even when applicant basics are still blank', () => {
    const draft = createEmptyCaseDraft();

    expect(draft.applicantProfile.fullName).toBe('');
    expect(draft.contactInfo.phoneNumber).toBe('');

    const updated = applySectionDraft(draft, 'requiredResources', {
      draftText: 'A compact office, bilingual operator, and inventory software are required.',
      unresolvedQuestions: ['official business office address'],
      assumedFields: ['businessOutline.requiredResources'],
    });

    expect(updated.businessOutline.requiredResources).toContain('inventory software');
    expect(updated.generationMetadata.unresolvedQuestions).toContain('official business office address');
    expect(updated.generationMetadata.assumedFields).toContain('businessOutline.requiredResources');
  });

  it('tells the model to draft from partial business context without inventing legal identity facts', () => {
    const prompt = buildSectionDraftingPrompt({
      draftableSection: 'profitabilityReason',
      targetLanguage: 'en',
      unresolvedData: ['applicant legal name', 'registered office address'],
      structuredFacts: {
        product: 'cross-border expansion support for wellness brands',
      },
    });

    expect(prompt).toContain('Draft from partial business context when necessary.');
    expect(prompt).toContain('Do not invent legal identity facts or official registration details.');
    expect(prompt).toContain('If information is missing, return a question or placeholder instead of inventing facts.');
  });
});
