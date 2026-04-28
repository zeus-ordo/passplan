import { NextResponse } from 'next/server';

import { exportSingleCasePdf } from '@/lib/documents/export-service';
import type { TemplateDocumentKey } from '@/lib/documents/templates';
import { FileCaseRepository } from '@/lib/storage/file-case-repository';

type PdfRouteContext = {
  params: Promise<{
    caseId: string;
  }>;
};

export async function GET(request: Request, context: PdfRouteContext) {
  const { caseId } = await context.params;
  const repository = new FileCaseRepository();
  const currentCase = await repository.getById(caseId);

  if (!currentCase) {
    return NextResponse.json({ message: 'Case not found' }, { status: 404 });
  }

  const url = new URL(request.url);
  const documentKey = url.searchParams.get('document') as TemplateDocumentKey | null;

  if (documentKey !== 'form1' && documentKey !== 'form12' && documentKey !== 'form3') {
    return NextResponse.json({ message: 'A document key is required for PDF export.' }, { status: 400 });
  }

  const document = await exportSingleCasePdf(documentKey, currentCase);

  return new NextResponse(new Uint8Array(document.buffer), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${document.fileName}"`,
    },
  });
}
