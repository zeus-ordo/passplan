import { describe, expect, it, vi } from 'vitest';

import { convertDocxBufferToPdf, createLibreOfficeCommand } from '@/lib/documents/pdf-converter';

describe('pdf converter', () => {
  it('builds a safe LibreOffice command wrapper', () => {
    const command = createLibreOfficeCommand('C:/tmp/in.docx', 'C:/tmp/out');

    expect(command).toContain('--headless');
    expect(command).toContain('"C:/tmp/in.docx"');
    expect(command).toContain('"C:/tmp/out"');
  });

  it('surfaces converter-not-installed errors clearly', async () => {
    const execute = vi.fn().mockRejectedValue(new Error('spawn soffice ENOENT'));

    await expect(convertDocxBufferToPdf(Buffer.from('docx'), 'sample.docx', execute)).rejects.toThrow(
      'LibreOffice conversion is unavailable',
    );
  });

  it('produces pdf bytes from generated docx bytes with an executor', async () => {
    const execute = vi.fn().mockResolvedValue(Buffer.from('%PDF-1.4'));

    const result = await convertDocxBufferToPdf(Buffer.from('docx'), 'sample.docx', execute);

    expect(result.fileName).toBe('sample.pdf');
    expect(result.buffer.toString('utf8')).toContain('%PDF');
  });
});
