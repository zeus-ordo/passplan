import type { CaseDraft } from '@/types/case';

export type Form3TemplateData = {
  currentDate: string;
  furigana: string;
  nameInJapanese: string;
  dateOfBirth: string;
  age: number | null;
  currentAddress: string;
  currentAddressReading: string;
  currentPhoneNumber: string;
  contactAddress: string;
  contactAddressReading: string;
  contactPhoneNumber: string;
  academicHistory: CaseDraft['resume']['academicHistory'];
  workHistory: CaseDraft['resume']['workHistory'];
  qualifications: CaseDraft['resume']['qualifications'];
  specialNotes: string;
  dependentsCount: number;
  hasSpouse: string;
  supportsSpouse: string;
  academicHistoryText: string;
  workHistoryText: string;
  qualificationsText: string;
  academicYear1: string;
  academicMonth1: string;
  academicContent1: string;
  academicYear2: string;
  academicMonth2: string;
  academicContent2: string;
  academicYear3: string;
  academicMonth3: string;
  academicContent3: string;
  academicYear4: string;
  academicMonth4: string;
  academicContent4: string;
  academicYear5: string;
  academicMonth5: string;
  academicContent5: string;
  academicYear6: string;
  academicMonth6: string;
  academicContent6: string;
  workYear1: string;
  workMonth1: string;
  workContent1: string;
  workYear2: string;
  workMonth2: string;
  workContent2: string;
  workYear3: string;
  workMonth3: string;
  workContent3: string;
  workYear4: string;
  workMonth4: string;
  workContent4: string;
  workYear5: string;
  workMonth5: string;
  workContent5: string;
  workYear6: string;
  workMonth6: string;
  workContent6: string;
  qualificationYear1: string;
  qualificationMonth1: string;
  qualificationContent1: string;
  qualificationYear2: string;
  qualificationMonth2: string;
  qualificationContent2: string;
  qualificationYear3: string;
  qualificationMonth3: string;
  qualificationContent3: string;
  qualificationYear4: string;
  qualificationMonth4: string;
  qualificationContent4: string;
  qualificationYear5: string;
  qualificationMonth5: string;
  qualificationContent5: string;
  qualificationYear6: string;
  qualificationMonth6: string;
  qualificationContent6: string;
  qualificationYear7: string;
  qualificationMonth7: string;
  qualificationContent7: string;
  photoFileName: string;
  photoStoragePath: string;
};

function getRowValue(rows: CaseDraft['resume']['academicHistory'], index: number) {
  const row = rows[index];
  return {
    year: row?.year ?? '',
    month: row?.month ?? '',
    content: row?.content ?? '',
  };
}

function stringifyHistory(rows: CaseDraft['resume']['academicHistory']) {
  return rows.map((row) => `${row.year}/${row.month} ${row.content}`.trim()).filter(Boolean).join('\n');
}

function toYesNo(value: boolean | null) {
  if (value === null) {
    return '';
  }
  return value ? 'Yes' : 'No';
}

export function mapCaseToForm3Template(input: CaseDraft): Form3TemplateData {
  const academic = Array.from({ length: 6 }, (_, index) => getRowValue(input.resume.academicHistory, index));
  const work = Array.from({ length: 6 }, (_, index) => getRowValue(input.resume.workHistory, index));
  const qualifications = Array.from({ length: 7 }, (_, index) => getRowValue(input.resume.qualifications, index));

  return {
    currentDate: input.applicantProfile.applicationDate,
    furigana: input.applicantProfile.furigana,
    nameInJapanese: input.applicantProfile.nameInJapanese,
    dateOfBirth: input.applicantProfile.dateOfBirth,
    age: input.applicantProfile.age,
    currentAddress: input.addressInfo.currentAddress,
    currentAddressReading: input.addressInfo.currentAddressReading,
    currentPhoneNumber: input.contactInfo.currentAddressPhoneNumber || input.contactInfo.phoneNumber,
    contactAddress: input.addressInfo.contactAddress,
    contactAddressReading: input.addressInfo.contactAddressReading,
    contactPhoneNumber: input.contactInfo.contactAddressPhoneNumber,
    academicHistory: input.resume.academicHistory,
    workHistory: input.resume.workHistory,
    qualifications: input.resume.qualifications,
    specialNotes: input.resume.specialNotes,
    dependentsCount: input.resume.dependentsCount,
    hasSpouse: toYesNo(input.resume.hasSpouse),
    supportsSpouse: toYesNo(input.resume.supportsSpouse),
    academicHistoryText: stringifyHistory(input.resume.academicHistory),
    workHistoryText: stringifyHistory(input.resume.workHistory),
    qualificationsText: stringifyHistory(input.resume.qualifications),
    academicYear1: academic[0].year,
    academicMonth1: academic[0].month,
    academicContent1: academic[0].content,
    academicYear2: academic[1].year,
    academicMonth2: academic[1].month,
    academicContent2: academic[1].content,
    academicYear3: academic[2].year,
    academicMonth3: academic[2].month,
    academicContent3: academic[2].content,
    academicYear4: academic[3].year,
    academicMonth4: academic[3].month,
    academicContent4: academic[3].content,
    academicYear5: academic[4].year,
    academicMonth5: academic[4].month,
    academicContent5: academic[4].content,
    academicYear6: academic[5].year,
    academicMonth6: academic[5].month,
    academicContent6: academic[5].content,
    workYear1: work[0].year,
    workMonth1: work[0].month,
    workContent1: work[0].content,
    workYear2: work[1].year,
    workMonth2: work[1].month,
    workContent2: work[1].content,
    workYear3: work[2].year,
    workMonth3: work[2].month,
    workContent3: work[2].content,
    workYear4: work[3].year,
    workMonth4: work[3].month,
    workContent4: work[3].content,
    workYear5: work[4].year,
    workMonth5: work[4].month,
    workContent5: work[4].content,
    workYear6: work[5].year,
    workMonth6: work[5].month,
    workContent6: work[5].content,
    qualificationYear1: qualifications[0].year,
    qualificationMonth1: qualifications[0].month,
    qualificationContent1: qualifications[0].content,
    qualificationYear2: qualifications[1].year,
    qualificationMonth2: qualifications[1].month,
    qualificationContent2: qualifications[1].content,
    qualificationYear3: qualifications[2].year,
    qualificationMonth3: qualifications[2].month,
    qualificationContent3: qualifications[2].content,
    qualificationYear4: qualifications[3].year,
    qualificationMonth4: qualifications[3].month,
    qualificationContent4: qualifications[3].content,
    qualificationYear5: qualifications[4].year,
    qualificationMonth5: qualifications[4].month,
    qualificationContent5: qualifications[4].content,
    qualificationYear6: qualifications[5].year,
    qualificationMonth6: qualifications[5].month,
    qualificationContent6: qualifications[5].content,
    qualificationYear7: qualifications[6].year,
    qualificationMonth7: qualifications[6].month,
    qualificationContent7: qualifications[6].content,
    photoFileName: input.resume.photoAsset?.fileName ?? '',
    photoStoragePath: input.resume.photoAsset?.storagePath ?? '',
  };
}
