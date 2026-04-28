import { mkdir, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

import { NextResponse } from 'next/server';

import { createCaseRepository } from '@/lib/storage/repository-factory';

type PhotoRouteContext = {
  params: Promise<{
    caseId: string;
  }>;
};

function getExtension(fileName: string, mimeType: string) {
  const fromName = extname(fileName);
  if (fromName) {
    return fromName;
  }
  if (mimeType === 'image/png') {
    return '.png';
  }
  if (mimeType === 'image/jpeg') {
    return '.jpg';
  }
  return '.bin';
}

export async function POST(request: Request, context: PhotoRouteContext) {
  const { caseId } = await context.params;
  const body = (await request.json()) as {
    fileName: string;
    mimeType: string;
    dataUrl: string;
  };

  const repository = createCaseRepository();
  const currentCase = await repository.getById(caseId);

  if (!currentCase) {
    return NextResponse.json({ message: 'Case not found' }, { status: 404 });
  }

  const matches = body.dataUrl.match(/^data:(.+);base64,(.+)$/);
  if (!matches) {
    return NextResponse.json({ message: 'Invalid image payload' }, { status: 400 });
  }

  const assetsDirectory = join(process.cwd(), 'data', 'cases', 'assets');
  await mkdir(assetsDirectory, { recursive: true });

  const extension = getExtension(body.fileName, body.mimeType);
  const outputPath = join(assetsDirectory, `${caseId}-photo${extension}`);
  await writeFile(outputPath, Buffer.from(matches[2], 'base64'));

  currentCase.resume.photoAsset = {
    fileName: body.fileName,
    mimeType: body.mimeType,
    storagePath: outputPath,
  };

  const updated = await repository.update(caseId, currentCase);
  return NextResponse.json({ case: updated });
}
