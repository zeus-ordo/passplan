import { describe, expect, it } from 'vitest';

import { generateThreeYearFinancePlan } from '@/lib/finance/generator';

describe('finance generator', () => {
  it('generates year 1-3 finance values from assumptions', () => {
    const result = generateThreeYearFinancePlan({
      year1Revenue: 1_000_000,
      costRatio: 0.3,
      fullTimeHeadcount: 1,
      partTimeHeadcount: 1,
      annualFullTimeCostPerPerson: 360_000,
      annualPartTimeCostPerPerson: 120_000,
      growthRateYear2: 0.2,
      growthRateYear3: 0.15,
      expenseProfile: 'standard',
    });

    expect(result.year1.sales).toBe(1_000_000);
    expect(result.year1.costOfGoodsSold).toBe(300_000);
    expect(result.year2.sales).toBe(1_200_000);
    expect(result.year3.sales).toBe(1_380_000);
    expect(result.year1.grossProfit).toBe(700_000);
    expect(result.year1.employeeSalary).toBe(480_000);
    expect(result.year1.operatingProfit).toBe(result.year1.grossProfit - result.year1.sellingGeneralAdministrativeExpenses);
  });

  it('uses expense profile to distribute SG&A fields', () => {
    const conservative = generateThreeYearFinancePlan({
      year1Revenue: 800_000,
      costRatio: 0.25,
      fullTimeHeadcount: 1,
      partTimeHeadcount: 0,
      annualFullTimeCostPerPerson: 300_000,
      annualPartTimeCostPerPerson: 0,
      growthRateYear2: 0.1,
      growthRateYear3: 0.1,
      expenseProfile: 'lean',
    });

    const aggressive = generateThreeYearFinancePlan({
      year1Revenue: 800_000,
      costRatio: 0.25,
      fullTimeHeadcount: 1,
      partTimeHeadcount: 0,
      annualFullTimeCostPerPerson: 300_000,
      annualPartTimeCostPerPerson: 0,
      growthRateYear2: 0.1,
      growthRateYear3: 0.1,
      expenseProfile: 'aggressive',
    });

    expect(conservative.year1.advertisingExpense).toBeLessThan(aggressive.year1.advertisingExpense);
    expect(conservative.year1.sellingGeneralAdministrativeExpenses).toBeLessThanOrEqual(conservative.year1.grossProfit);
  });
});
