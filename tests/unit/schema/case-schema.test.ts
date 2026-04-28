import { describe, expect, it } from 'vitest';

import { createEmptyCaseDraft, supportedDocumentLanguages } from '@/lib/schema/case-schema';

describe('case schema', () => {
  it('creates a canonical case draft with required top-level domains', () => {
    const draft = createEmptyCaseDraft();

    expect(draft).toHaveProperty('applicantProfile');
    expect(draft).toHaveProperty('contactInfo');
    expect(draft).toHaveProperty('addressInfo');
    expect(draft).toHaveProperty('resume');
    expect(draft).toHaveProperty('businessProfile');
    expect(draft).toHaveProperty('businessPartners');
    expect(draft).toHaveProperty('shareholders');
    expect(draft).toHaveProperty('boardMembers');
    expect(draft).toHaveProperty('employeePlan');
    expect(draft).toHaveProperty('businessOutline');
    expect(draft).toHaveProperty('activitySchedule');
    expect(draft).toHaveProperty('profitPlan');
    expect(draft).toHaveProperty('capitalPlan');
    expect(draft).toHaveProperty('documentLanguage');
    expect(draft).toHaveProperty('localizedContent');
    expect(draft).toHaveProperty('generationMetadata');
    expect(draft).toHaveProperty('caseMetadata');
  });

  it('defaults repeatable collections to arrays', () => {
    const draft = createEmptyCaseDraft();

    expect(draft.resume.academicHistory).toEqual([]);
    expect(draft.resume.workHistory).toEqual([]);
    expect(draft.resume.qualifications).toEqual([]);
    expect(draft.businessPartners).toEqual([]);
    expect(draft.shareholders).toEqual([]);
    expect(draft.boardMembers).toEqual([]);
    expect(draft.activitySchedule).toEqual([]);
  });

  it('restricts document language choices to supported values', () => {
    expect(supportedDocumentLanguages).toEqual(['zh-TW', 'en', 'ja']);
  });

  it('keeps the optional photo field unset by default', () => {
    const draft = createEmptyCaseDraft();

    expect(draft.resume.photoAsset).toBeUndefined();
  });

  it('creates multilingual content slots for every supported language', () => {
    const draft = createEmptyCaseDraft();

    expect(Object.keys(draft.localizedContent)).toEqual(['zh-TW', 'en', 'ja']);
    expect(draft.localizedContent.en.businessConcept).toBe('');
    expect(draft.localizedContent['zh-TW'].fukuokaMotivation).toBe('');
    expect(draft.localizedContent.ja.businessOperations).toBe('');
    expect(draft.localizedContent.en.timeline).toEqual([]);
  });

  it('creates case metadata with default title and status', () => {
    const draft = createEmptyCaseDraft();

    expect(draft.caseMetadata.title).toBe('');
    expect(draft.caseMetadata.status).toBe('draft');
    expect(draft.caseMetadata.archivedAt).toBeNull();
  });
});
