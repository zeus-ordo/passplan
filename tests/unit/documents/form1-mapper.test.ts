import { describe, expect, it } from 'vitest';

import { createEmptyCaseDraft } from '@/lib/schema/case-schema';
import { mapCaseToForm1Template } from '@/lib/documents/form1-mapper';

describe('form1 mapper', () => {
  it('maps only variable applicant fields for Form 1', () => {
    const draft = createEmptyCaseDraft();
    draft.applicantProfile.applicationDate = '2026-04-01';
    draft.applicantProfile.fullName = 'Jane Founder';
    draft.applicantProfile.nationalityOrRegion = 'Taiwan';
    draft.addressInfo.currentAddress = 'Fukuoka City, Hakata';
    draft.contactInfo.phoneNumber = '+81-90-1111-2222';
    draft.contactInfo.emailAddress = 'jane@example.com';

    const mapped = mapCaseToForm1Template(draft);

    expect(mapped.applicantName).toBe('Jane Founder');
    expect(mapped.nationalityOrRegion).toBe('Taiwan');
    expect(mapped.address).toBe('Fukuoka City, Hakata');
    expect(mapped.phoneNumber).toBe('+81-90-1111-2222');
    expect(mapped.emailAddress).toBe('jane@example.com');
    expect(Object.keys(mapped)).not.toContain('consentText');
  });
});
