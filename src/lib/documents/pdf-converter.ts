import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export type PdfConversionExecutor = (inputPath: string, outputDirectory: string) => Promise<Buffer>;

export type RenderedPdf = {
  fileName: string;
  buffer: Buffer;
};

export function createLibreOfficeCommand(inputPath: string, outputDirectory: string) {
  return `soffice --headless --convert-to pdf --outdir "${outputDirectory}" "${inputPath}"`;
}

async function defaultExecutor(inputPath: string, outputDirectory: string): Promise<Buffer> {
  const outputBaseName = `${inputPath.split(/[/\\]/).pop()?.replace(/\.docx$/, '')}.pdf`;
  const outputPath = join(outputDirectory, outputBaseName);

  try {
    await execFileAsync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', outputDirectory, inputPath]);
    return readFile(outputPath);
  } catch {
    const script = [
      '$word = New-Object -ComObject Word.Application',
      '$word.Visible = $false',
      `$doc = $word.Documents.Open("${inputPath}")`,
      `$doc.SaveAs([ref]"${outputPath}", [ref]17)`,
      '$doc.Close()',
      '$word.Quit()',
    ].join('; ');

    await execFileAsync('powershell', ['-ExecutionPolicy', 'Bypass', '-Command', script]);
    return readFile(outputPath);
  }
}

export async function convertDocxBufferToPdf(
  docxBuffer: Buffer,
  fileName: string,
  execute: PdfConversionExecutor = defaultExecutor,
): Promise<RenderedPdf> {
  const tempRoot = join(process.cwd(), '.tmp', 'pdf-conversion', randomUUID());
  const inputPath = join(tempRoot, fileName);

  try {
    await mkdir(tempRoot, { recursive: true });
    await writeFile(inputPath, docxBuffer);

    const pdfBuffer = await execute(inputPath, tempRoot);
    return {
      fileName: fileName.replace(/\.docx$/, '.pdf'),
      buffer: pdfBuffer,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown PDF conversion error';
    if (message.includes('ENOENT') || message.includes('soffice')) {
      throw new Error('LibreOffice conversion is unavailable in the current environment.');
    }
    throw error;
  } finally {
    await rm(tempRoot, { recursive: true, force: true });
  }
}
