import { NextResponse } from 'next/server';

import { renderCaseDocument } from '@/lib/documents/docx-renderer';
import { exportCaseDocxBundle, exportCaseDocxZip, exportCaseDocxZipForLanguages } from '@/lib/documents/export-service';
import { supportedLocales, type AppLocale } from '@/lib/i18n/config';
import type { TemplateDocumentKey } from '@/lib/documents/templates';
import { createCaseRepository } from '@/lib/storage/repository-factory';

type ExportRouteContext = {
  params: Promise<{
    caseId: string;
  }>;
};

export async function GET(request: Request, context: ExportRouteContext) {
  const { caseId } = await context.params;
  const repository = createCaseRepository();
  const currentCase = await repository.getById(caseId);

  if (!currentCase) {
    return NextResponse.json({ message: 'Case not found' }, { status: 404 });
  }

  const url = new URL(request.url);
  const documentKey = url.searchParams.get('document') as TemplateDocumentKey | null;
  const languages = (url.searchParams.get('languages') ?? '')
    .split(',')
    .map((language) => language.trim())
    .filter((language): language is AppLocale => supportedLocales.includes(language as AppLocale));

  if (documentKey === 'form1' || documentKey === 'form12' || documentKey === 'form3') {
    const document = await renderCaseDocument(documentKey, currentCase);
    const body = new Uint8Array(document.buffer);
    return new NextResponse(body, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="${document.fileName}"`,
      },
    });
  }

  const format = url.searchParams.get('format');
  if (format === 'json') {
    const documents = await exportCaseDocxBundle(currentCase);
    return NextResponse.json({
      documents: documents.map((document) => ({
        documentKey: document.documentKey,
        fileName: document.fileName,
        size: document.buffer.byteLength,
      })),
    });
  }

  const archive = languages.length > 0 ? await exportCaseDocxZipForLanguages(currentCase, languages) : await exportCaseDocxZip(currentCase);
  return new NextResponse(new Uint8Array(archive), {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="case-${caseId}-docx.zip"`,
    },
  });
}
