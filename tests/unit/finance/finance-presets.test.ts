import { describe, expect, it } from 'vitest';

import { getFinancePresetForIndustry } from '@/lib/finance/presets';

describe('finance presets', () => {
  it('returns a preset for each supported industry category', () => {
    expect(getFinancePresetForIndustry('trade').expenseProfile).toBe('standard');
    expect(getFinancePresetForIndustry('logistics').costRatio).toBeGreaterThan(0.3);
    expect(getFinancePresetForIndustry('knowledgeCreation').growthRateYear2).toBeGreaterThanOrEqual(0.15);
  });

  it('falls back to a safe standard preset when industry is null', () => {
    const preset = getFinancePresetForIndustry(null);

    expect(preset.expenseProfile).toBe('standard');
    expect(preset.costRatio).toBeGreaterThan(0);
  });
});
