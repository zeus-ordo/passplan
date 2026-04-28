import { NextResponse } from 'next/server';

import { exportCasePdfZip, exportCasePdfZipForLanguages, exportSingleCasePdf } from '@/lib/documents/export-service';
import { supportedLocales, type AppLocale } from '@/lib/i18n/config';
import type { TemplateDocumentKey } from '@/lib/documents/templates';
import { createCaseRepository } from '@/lib/storage/repository-factory';

type PdfRouteContext = {
  params: Promise<{
    caseId: string;
  }>;
};

export async function GET(request: Request, context: PdfRouteContext) {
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

  if (documentKey !== 'form1' && documentKey !== 'form12' && documentKey !== 'form3') {
    const archive = languages.length > 0 ? await exportCasePdfZipForLanguages(currentCase, languages) : await exportCasePdfZip(currentCase);
    return new NextResponse(new Uint8Array(archive), {
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="case-${caseId}-pdf.zip"`,
      },
    });
  }

  const document = await exportSingleCasePdf(documentKey, currentCase);

  return new NextResponse(new Uint8Array(document.buffer), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${document.fileName}"`,
    },
  });
}
