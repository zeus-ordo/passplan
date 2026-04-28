import { readFileSync } from 'node:fs';

import PizZip from 'pizzip';
import { describe, expect, it } from 'vitest';

import { templateRegistry } from '@/lib/documents/templates';

function readTemplateXml(path: string) {
  const buffer = readFileSync(path);
  const zip = new PizZip(buffer.toString('binary'));
  return zip.file('word/document.xml')?.asText() ?? '';
}

function normalizeXml(xml: string) {
  return xml.replace(/<[^>]+>/g, '').replace(/\s+/g, '');
}

describe('template placeholder coverage', () => {
  it('contains coverage placeholders declared in the template registry', () => {
    for (const template of Object.values(templateRegistry)) {
      const xml = normalizeXml(readTemplateXml(template.renderTemplatePath));

      for (const key of template.coverageKeys) {
        expect(xml).toContain(`{${key}}`);
      }
    }
  });
});
