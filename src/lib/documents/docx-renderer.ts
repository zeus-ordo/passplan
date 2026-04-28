import { randomUUID } from 'node:crypto';
import { execFile } from 'node:child_process';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { promisify } from 'node:util';

import Docxtemplater from 'docxtemplater';
import PizZip from 'pizzip';

import { mapCaseToForm1Template } from '@/lib/documents/form1-mapper';
import { mapCaseToForm12Template } from '@/lib/documents/form12-mapper';
import { mapCaseToForm3Template } from '@/lib/documents/form3-mapper';
import { templateRegistry, type TemplateDocumentKey } from '@/lib/documents/templates';
import type { CaseDraft } from '@/types/case';

const execFileAsync = promisify(execFile);

export type RenderedDocument = {
  documentKey: TemplateDocumentKey;
  fileName: string;
  buffer: Buffer;
};

function getTemplatePayload(documentKey: TemplateDocumentKey, draft: CaseDraft) {
  switch (documentKey) {
    case 'form1':
      return mapCaseToForm1Template(draft);
    case 'form12':
      return mapCaseToForm12Template(draft);
    case 'form3':
      return mapCaseToForm3Template(draft);
  }
}

function buildFileName(documentKey: TemplateDocumentKey, draft: CaseDraft) {
  const applicantName = draft.applicantProfile.fullName.trim() || 'case';
  return `${documentKey}-${applicantName.replace(/\s+/g, '-').toLowerCase()}.docx`;
}

async function injectForm3Photo(documentBuffer: Buffer, draft: CaseDraft) {
  const photoPath = draft.resume.photoAsset?.storagePath;
  if (!photoPath) {
    return documentBuffer;
  }

  const tempRoot = join(process.cwd(), '.tmp', 'form3-photo', randomUUID());
  const tempDocxPath = join(tempRoot, 'form3.docx');

  try {
    await mkdir(tempRoot, { recursive: true });
    await writeFile(tempDocxPath, documentBuffer);

    const script = [
      '$word = New-Object -ComObject Word.Application',
      '$word.Visible = $false',
      `$doc = $word.Documents.Open("${tempDocxPath}")`,
      '$table = $doc.Tables.Item(1)',
      '$range = $table.Cell(1,3).Range',
      '$range.End = $range.End - 1',
      '$range.Text = ""',
      `$doc.InlineShapes.AddPicture("${photoPath}",$false,$true,$range) | Out-Null`,
      '$doc.Save()',
      '$doc.Close()',
      '$word.Quit()',
    ].join('; ');

    await execFileAsync('powershell', ['-ExecutionPolicy', 'Bypass', '-Command', script]);
    return readFile(tempDocxPath);
  } finally {
    await rm(tempRoot, { recursive: true, force: true });
  }
}

export async function renderCaseDocument(documentKey: TemplateDocumentKey, draft: CaseDraft): Promise<RenderedDocument> {
  const template = templateRegistry[documentKey];
  const templateBytes = await readFile(template.renderTemplatePath);
  const payload = getTemplatePayload(documentKey, draft);
  const zip = new PizZip(templateBytes.toString('binary'));
  const doc = new Docxtemplater(zip, {
    linebreaks: true,
    paragraphLoop: true,
    delimiters: {
      start: '{{',
      end: '}}',
    },
  });

  doc.render(payload);
  const renderedBuffer = doc.getZip().generate({ type: 'nodebuffer' });
  const output = documentKey === 'form3' ? await injectForm3Photo(renderedBuffer, draft) : renderedBuffer;

  return {
    documentKey,
    fileName: buildFileName(documentKey, draft),
    buffer: output,
  };
}

export async function renderAllCaseDocuments(draft: CaseDraft): Promise<RenderedDocument[]> {
  return Promise.all([
    renderCaseDocument('form1', draft),
    renderCaseDocument('form12', draft),
    renderCaseDocument('form3', draft),
  ]);
}
