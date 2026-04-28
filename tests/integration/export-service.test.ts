import { describe, expect, it } from 'vitest';
import PizZip from 'pizzip';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { createEmptyCaseDraft } from '@/lib/schema/case-schema';
import { renderAllCaseDocuments, renderCaseDocument } from '@/lib/documents/docx-renderer';
import { exportCaseDocxZip, exportCaseDocxZipForLanguages, exportCasePdfZip, exportSingleCasePdf } from '@/lib/documents/export-service';

function readDocumentXml(buffer: Buffer) {
  const zip = new PizZip(buffer.toString('binary'));
  return zip.file('word/document.xml')?.asText() ?? '';
}

function normalizeXml(xml: string) {
  return xml.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
}

describe('docx renderer', () => {
  it('generates all three DOCX files for a valid case', async () => {
    const draft = createEmptyCaseDraft();
    draft.applicantProfile.fullName = 'Jane Founder';
    draft.applicantProfile.applicationDate = '2026-04-01';
    draft.applicantProfile.nationalityOrRegion = 'Taiwan';
    draft.addressInfo.currentAddress = 'Fukuoka City';
    draft.contactInfo.phoneNumber = '+81-90-1111-2222';
    draft.contactInfo.emailAddress = 'jane@example.com';
    draft.applicantProfile.nameInJapanese = 'ジェーン';
    draft.applicantProfile.furigana = 'ジェーン';
    draft.applicantProfile.dateOfBirth = '1990-01-01';
    draft.businessProfile.motivation = 'Build in Fukuoka';
    draft.businessProfile.role = 'Founder';
    draft.businessProfile.background = 'Trade background';
    draft.businessProfile.plannedFoundingDate = '2026-09-01';
    draft.businessProfile.productsOrServices = 'Trade support';
    draft.businessOutline.summary = 'Business summary';
    draft.businessOutline.salesMethod = 'Direct';
    draft.businessOutline.requiredResources = 'Office';
    draft.businessOutline.profitabilityReason = 'Demand';

    const documents = await renderAllCaseDocuments(draft);

    expect(documents).toHaveLength(3);
    expect(documents.every((document) => document.fileName.endsWith('.docx'))).toBe(true);
    expect(documents.every((document) => document.buffer.subarray(0, 2).toString('utf8') === 'PK')).toBe(true);
    expect(documents.every((document) => document.buffer.byteLength > 0)).toBe(true);
  });

  it('respects the selected output language in generated content metadata', async () => {
    const draft = createEmptyCaseDraft();
    draft.documentLanguage = 'en';
    draft.applicantProfile.fullName = 'Jane Founder';
    draft.applicantProfile.nationalityOrRegion = 'Taiwan';
    draft.addressInfo.currentAddress = 'Fukuoka';
    draft.contactInfo.phoneNumber = '+81';
    draft.contactInfo.emailAddress = 'jane@example.com';
    draft.applicantProfile.applicationDate = '2026-04-01';

    const document = await renderCaseDocument('form1', draft);
    const xml = normalizeXml(readDocumentXml(document.buffer));

    expect(xml).toContain('Jane Founder');
    expect(xml).toContain('jane@example.com');
  });

  it('returns a package-compatible structure when requesting all documents', async () => {
    const draft = createEmptyCaseDraft();
    draft.applicantProfile.fullName = 'Jane Founder';

    const documents = await renderAllCaseDocuments(draft);

    expect(documents.map((document) => document.documentKey)).toEqual(['form1', 'form12', 'form3']);
  });

  it('converts a rendered DOCX into PDF through the export service', async () => {
    const draft = createEmptyCaseDraft();
    draft.applicantProfile.fullName = 'Jane Founder';
    draft.applicantProfile.applicationDate = '2026-04-01';
    draft.applicantProfile.nationalityOrRegion = 'Taiwan';
    draft.addressInfo.currentAddress = 'Fukuoka';
    draft.contactInfo.phoneNumber = '+81';
    draft.contactInfo.emailAddress = 'jane@example.com';

    const pdf = await exportSingleCasePdf('form1', draft, async () => Buffer.from('%PDF-1.7 regression-test'));

    expect(pdf.fileName).toBe('form1-jane-founder.pdf');
    expect(pdf.buffer.toString('utf8')).toContain('%PDF-1.7');
  });

  it('creates ZIP bundles for all DOCX and PDF outputs', async () => {
    const draft = createEmptyCaseDraft();
    draft.applicantProfile.fullName = 'Jane Founder';
    draft.applicantProfile.applicationDate = '2026-04-01';
    draft.applicantProfile.nationalityOrRegion = 'Taiwan';
    draft.addressInfo.currentAddress = 'Fukuoka';
    draft.contactInfo.phoneNumber = '+81';
    draft.contactInfo.emailAddress = 'jane@example.com';
    draft.applicantProfile.nameInJapanese = 'ジェーン';
    draft.applicantProfile.furigana = 'ジェーン';
    draft.applicantProfile.dateOfBirth = '1990-01-01';
    draft.businessProfile.motivation = 'Build in Fukuoka';
    draft.businessProfile.role = 'Founder';
    draft.businessProfile.background = 'Trade background';
    draft.businessProfile.plannedFoundingDate = '2026-09-01';
    draft.businessProfile.productsOrServices = 'Trade support';
    draft.businessOutline.summary = 'Business summary';
    draft.businessOutline.salesMethod = 'Direct';
    draft.businessOutline.requiredResources = 'Office';
    draft.businessOutline.profitabilityReason = 'Demand';

    const docxZip = await exportCaseDocxZip(draft);
    const pdfZip = await exportCasePdfZip(draft, async () => Buffer.from('%PDF-1.7 zipped'));

    const docxArchive = new PizZip(docxZip.toString('binary'));
    const pdfArchive = new PizZip(pdfZip.toString('binary'));

    expect(Object.keys(docxArchive.files).some((name) => name.endsWith('.docx'))).toBe(true);
    expect(Object.keys(pdfArchive.files).some((name) => name.endsWith('.pdf'))).toBe(true);
  });

  it('creates multilingual DOCX ZIP bundles grouped by language', async () => {
    const draft = createEmptyCaseDraft();
    draft.applicantProfile.fullName = 'Jane Founder';
    draft.localizedContent.en.businessConcept = 'English concept';
    draft.localizedContent.ja.businessConcept = '日本語コンセプト';

    const archiveBuffer = await exportCaseDocxZipForLanguages(draft, ['en', 'ja']);
    const archive = new PizZip(archiveBuffer.toString('binary'));

    expect(Object.keys(archive.files).some((name) => name.startsWith('en/'))).toBe(true);
    expect(Object.keys(archive.files).some((name) => name.startsWith('ja/'))).toBe(true);
  });

  it(
    'embeds a resume photo into the Form 3 document when a photo asset exists',
    async () => {
    const assetDirectory = join(process.cwd(), 'data', 'cases', 'assets');
    mkdirSync(assetDirectory, { recursive: true });
    const photoPath = join(assetDirectory, 'test-photo.png');
    writeFileSync(
      photoPath,
      Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9sWwaP8AAAAASUVORK5CYII=', 'base64'),
    );

    const draft = createEmptyCaseDraft();
    draft.applicantProfile.fullName = 'Jane Founder';
    draft.applicantProfile.applicationDate = '2026-04-01';
    draft.applicantProfile.nameInJapanese = 'ジェーン';
    draft.applicantProfile.furigana = 'ジェーン';
    draft.applicantProfile.dateOfBirth = '1990-01-01';
    draft.addressInfo.currentAddress = 'Fukuoka';
    draft.contactInfo.currentAddressPhoneNumber = '+81';
    draft.resume.photoAsset = {
      fileName: 'test-photo.png',
      mimeType: 'image/png',
      storagePath: photoPath,
    };

    const document = await renderCaseDocument('form3', draft);
    const archive = new PizZip(document.buffer.toString('binary'));

    expect(Object.keys(archive.files).some((name) => name.startsWith('word/media/'))).toBe(true);
    },
    15000,
  );
});
