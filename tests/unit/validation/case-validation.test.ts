import { describe, expect, it } from 'vitest';

import { createEmptyCaseDraft } from '@/lib/schema/case-schema';
import { validateCaseDraft } from '@/lib/validation/case-validation';

describe('case validation', () => {
  it('flags missing required Form 1 identity fields', () => {
    const draft = createEmptyCaseDraft();
    const result = validateCaseDraft(draft);

    expect(result.errors.form1).toContain('Applicant name is required for Form 1.');
    expect(result.errors.form1).toContain('Nationality / region is required for Form 1.');
  });

  it('flags missing required Form 1-2 narrative fields', () => {
    const draft = createEmptyCaseDraft();
    const result = validateCaseDraft(draft);

    expect(result.errors.form12).toContain('Business motivation is required for Form 1-2.');
    expect(result.errors.form12).toContain('Business summary is required for Form 1-2.');
  });

  it('flags missing required Form 3 resume fields', () => {
    const draft = createEmptyCaseDraft();
    const result = validateCaseDraft(draft);

    expect(result.errors.form3).toContain('Name in Japanese characters is required for Form 3.');
    expect(result.errors.form3).toContain('Date of birth is required for Form 3.');
  });

  it('detects cross-document name mismatches', () => {
    const draft = createEmptyCaseDraft();
    draft.applicantProfile.fullName = 'Jane Founder';
    draft.applicantProfile.nameInJapanese = 'ジェーン';
    draft.resume.specialNotes = 'Applicant name override: Somebody Else';

    const result = validateCaseDraft(draft);

    expect(result.crossDocument).toContain('Applicant name appears inconsistent across stored form sections.');
  });
});
