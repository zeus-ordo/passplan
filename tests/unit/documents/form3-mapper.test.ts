import { describe, expect, it } from 'vitest';

import { createEmptyCaseDraft } from '@/lib/schema/case-schema';
import { mapCaseToForm3Template } from '@/lib/documents/form3-mapper';

describe('form3 mapper', () => {
  it('maps resume rows and spouse dependent flags', () => {
    const draft = createEmptyCaseDraft();
    draft.applicantProfile.applicationDate = '2026-04-01';
    draft.applicantProfile.furigana = 'ジェーン ファウンダー';
    draft.applicantProfile.nameInJapanese = 'ジェーン';
    draft.applicantProfile.dateOfBirth = '1990-01-01';
    draft.addressInfo.currentAddress = 'Fukuoka City';
    draft.contactInfo.currentAddressPhoneNumber = '+81-90-0000-0000';
    draft.resume.academicHistory.push({ year: '2012', month: '06', content: 'Bachelor degree' });
    draft.resume.workHistory.push({ year: '2013', month: '04', content: 'Joined logistics firm' });
    draft.resume.qualifications.push({ year: '2020', month: '07', content: 'Trade certification' });
    draft.resume.qualifications.push({ year: '2021', month: '08', content: 'Business manager prep' });
    draft.resume.hasSpouse = true;
    draft.resume.supportsSpouse = false;
    draft.resume.photoAsset = {
      fileName: 'resume-photo.jpg',
      mimeType: 'image/jpeg',
      storagePath: 'data/cases/assets/resume-photo.jpg',
    };

    const mapped = mapCaseToForm3Template(draft);

    expect(mapped.nameInJapanese).toBe('ジェーン');
    expect(mapped.academicHistory).toHaveLength(1);
    expect(mapped.workHistory).toHaveLength(1);
    expect(mapped.qualifications).toHaveLength(2);
    expect(mapped.hasSpouse).toBe('Yes');
    expect(mapped.supportsSpouse).toBe('No');
    expect(mapped.academicYear1).toBe('2012');
    expect(mapped.workContent1).toContain('Joined logistics firm');
    expect(mapped.qualificationContent2).toContain('Business manager prep');
    expect(mapped.photoFileName).toBe('resume-photo.jpg');
    expect(mapped.photoStoragePath).toContain('assets');
  });
});
