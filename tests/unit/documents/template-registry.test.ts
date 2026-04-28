import { describe, expect, it } from 'vitest';

import { templateRegistry } from '@/lib/documents/templates';

describe('template registry metadata', () => {
  it('defines version and source metadata for every template', () => {
    for (const template of Object.values(templateRegistry)) {
      expect(template.version).toMatch(/^v\d+/);
      expect(template.sourceDescription.length).toBeGreaterThan(0);
      expect(template.coverageKeys.length).toBeGreaterThan(0);
    }
  });

  it('tracks expected high-risk placeholders for each template', () => {
    expect(templateRegistry.form1.coverageKeys).toContain('applicationDate');
    expect(templateRegistry.form12.coverageKeys).toContain('year1OperatingProfit');
    expect(templateRegistry.form3.coverageKeys).toContain('qualificationContent7');
  });
});
