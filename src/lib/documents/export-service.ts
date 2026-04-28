import PizZip from 'pizzip';

import { renderAllCaseDocuments, renderCaseDocument, type RenderedDocument } from '@/lib/documents/docx-renderer';
import { resolveDraftForLanguage } from '@/lib/documents/localized-draft';
import { convertDocxBufferToPdf, type PdfConversionExecutor, type RenderedPdf } from '@/lib/documents/pdf-converter';
import type { TemplateDocumentKey } from '@/lib/documents/templates';
import type { AppLocale } from '@/lib/i18n/config';
import type { CaseDraft } from '@/types/case';

export async function exportCaseDocxBundle(draft: CaseDraft): Promise<RenderedDocument[]> {
  return renderAllCaseDocuments(draft);
}

function createZipBundle(files: Array<{ fileName: string; buffer: Buffer }>) {
  const zip = new PizZip();

  for (const file of files) {
    zip.file(file.fileName, file.buffer.toString('binary'), { binary: true });
  }

  return zip.generate({ type: 'nodebuffer' });
}

export async function exportSingleCaseDocx(
  documentKey: TemplateDocumentKey,
  draft: CaseDraft,
): Promise<RenderedDocument> {
  return renderCaseDocument(documentKey, draft);
}

export async function exportSingleCasePdf(
  documentKey: TemplateDocumentKey,
  draft: CaseDraft,
  execute?: PdfConversionExecutor,
): Promise<RenderedPdf> {
  const docxDocument = await renderCaseDocument(documentKey, draft);
  return convertDocxBufferToPdf(docxDocument.buffer, docxDocument.fileName, execute);
}

export async function exportCaseDocxZip(draft: CaseDraft): Promise<Buffer> {
  const documents = await exportCaseDocxBundle(draft);
  return createZipBundle(documents);
}

export async function exportCasePdfZip(draft: CaseDraft, execute?: PdfConversionExecutor): Promise<Buffer> {
  const docxDocuments = await exportCaseDocxBundle(draft);
  const pdfDocuments = await Promise.all(
    docxDocuments.map((document) => convertDocxBufferToPdf(document.buffer, document.fileName, execute)),
  );
  return createZipBundle(pdfDocuments);
}

export async function exportCaseDocxZipForLanguages(draft: CaseDraft, languages: AppLocale[]): Promise<Buffer> {
  const documents = await Promise.all(
    languages.flatMap((language) =>
      ['form1', 'form12', 'form3'].map(async (documentKey) => {
        const localizedDraft = resolveDraftForLanguage(draft, language);
        const rendered = await renderCaseDocument(documentKey as TemplateDocumentKey, localizedDraft);
        return {
          fileName: `${language}/${rendered.fileName}`,
          buffer: rendered.buffer,
        };
      }),
    ),
  );

  return createZipBundle(documents);
}

export async function exportCasePdfZipForLanguages(
  draft: CaseDraft,
  languages: AppLocale[],
  execute?: PdfConversionExecutor,
): Promise<Buffer> {
  const documents = await Promise.all(
    languages.flatMap((language) =>
      ['form1', 'form12', 'form3'].map(async (documentKey) => {
        const localizedDraft = resolveDraftForLanguage(draft, language);
        const rendered = await exportSingleCasePdf(documentKey as TemplateDocumentKey, localizedDraft, execute);
        return {
          fileName: `${language}/${rendered.fileName}`,
          buffer: rendered.buffer,
        };
      }),
    ),
  );

  return createZipBundle(documents);
}
