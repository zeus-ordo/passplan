import { NextResponse } from 'next/server';

import { renderAllCaseDocuments, renderCaseDocument } from '@/lib/documents/docx-renderer';
import type { TemplateDocumentKey } from '@/lib/documents/templates';
import { FileCaseRepository } from '@/lib/storage/file-case-repository';

type ExportRouteContext = {
  params: Promise<{
    caseId: string;
  }>;
};

export async function GET(request: Request, context: ExportRouteContext) {
  const { caseId } = await context.params;
  const repository = new FileCaseRepository();
  const currentCase = await repository.getById(caseId);

  if (!currentCase) {
    return NextResponse.json({ message: 'Case not found' }, { status: 404 });
  }

  const url = new URL(request.url);
  const documentKey = url.searchParams.get('document') as TemplateDocumentKey | null;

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

  const documents = await renderAllCaseDocuments(currentCase);

  return NextResponse.json({
    documents: documents.map((document) => ({
      documentKey: document.documentKey,
      fileName: document.fileName,
      size: document.buffer.byteLength,
    })),
  });
}
