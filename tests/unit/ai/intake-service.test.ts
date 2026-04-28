import { describe, expect, it } from 'vitest';

import { createEmptyCaseDraft } from '@/lib/schema/case-schema';
import { buildIntakeExtractionPrompt } from '@/lib/ai/prompts/intake-extraction';
import { deriveIntakeExtractionFromTranscript, mergeIntakeExtraction } from '@/lib/ai/intake-service';

describe('intake service', () => {
  it('extracts applicant and business facts from free-form content shape', () => {
    const draft = createEmptyCaseDraft();

    const merged = mergeIntakeExtraction(draft, {
      confirmed: {
        applicantProfile: {
          fullName: 'Jane Founder',
          nationalityOrRegion: 'Taiwan',
        },
        businessProfile: {
          productsOrServices: 'Cross-border wellness product export support',
        },
      },
      assumed: {},
      missing: [],
    });

    expect(merged.applicantProfile.fullName).toBe('Jane Founder');
    expect(merged.applicantProfile.nationalityOrRegion).toBe('Taiwan');
    expect(merged.businessProfile.productsOrServices).toContain('Cross-border');
  });

  it('preserves existing confirmed fields when merging', () => {
    const draft = createEmptyCaseDraft();
    draft.applicantProfile.fullName = 'Existing Name';

    const merged = mergeIntakeExtraction(draft, {
      confirmed: {
        applicantProfile: {
          fullName: 'New Name',
        },
      },
      assumed: {},
      missing: [],
    });

    expect(merged.applicantProfile.fullName).toBe('Existing Name');
  });

  it('marks uncertain values as unresolved instead of confirmed', () => {
    const draft = createEmptyCaseDraft();

    const merged = mergeIntakeExtraction(draft, {
      confirmed: {},
      assumed: {
        businessOutline: {
          summary: 'Assumed draft summary',
        },
      },
      missing: ['planned founding date'],
    });

    expect(merged.businessOutline.summary).toBe('Assumed draft summary');
    expect(merged.generationMetadata.assumedFields).toContain('businessOutline.summary');
    expect(merged.generationMetadata.unresolvedQuestions).toContain('planned founding date');
  });

  it('never includes fixed official template text in the merge payload', () => {
    const prompt = buildIntakeExtractionPrompt({
      transcript: 'I want to open a logistics startup in Fukuoka.',
      locale: 'en',
    });

    expect(prompt).toContain('Do not rewrite official consent or legal template text.');
  });

  it('derives template-relevant draft fields from a free-form transcript', () => {
    const extraction = deriveIntakeExtractionFromTranscript(
      'I want to build a B2B wellness export support business in Fukuoka, but I have not decided my capital yet.',
    );

    expect(extraction.assumed.businessOutline?.summary).toContain('wellness export support');
    expect(extraction.assumed.businessOutline?.salesMethod).toBe('B2B sales');
    expect(extraction.missing).toContain('planned founding date');
  });

  it('writes generated intake content into multiple localized content slots', () => {
    const draft = createEmptyCaseDraft();

    const merged = mergeIntakeExtraction(
      draft,
      {
        confirmed: {},
        assumed: {
          businessProfile: {
            motivation: 'Build in Fukuoka',
          },
          businessOutline: {
            summary: 'Cross-border wellness support',
            salesMethod: 'B2B sales',
          },
        },
        missing: [],
      },
      ['en', 'ja'],
    );

    expect(merged.localizedContent.en.businessConcept).toBe('Cross-border wellness support');
    expect(merged.localizedContent.ja.fukuokaMotivation).toBe('Build in Fukuoka');
    expect(merged.localizedContent.en.businessOperations).toBe('B2B sales');
  });
});
