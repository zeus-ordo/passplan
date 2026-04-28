import { describe, expect, it } from 'vitest';

import { createEmptyCaseDraft } from '@/lib/schema/case-schema';
import { validateFinancialPlan } from '@/lib/validation/financial-validation';
import { validateLayoutConstraints } from '@/lib/validation/layout-validation';

describe('layout and financial validation', () => {
  it('blocks export when shareholder rows exceed the template limit', () => {
    const draft = createEmptyCaseDraft();
    draft.shareholders = [
      { name: 'A', address: 'x', ownershipRatio: 30 },
      { name: 'B', address: 'y', ownershipRatio: 30 },
      { name: 'C', address: 'z', ownershipRatio: 20 },
      { name: 'D', address: 'w', ownershipRatio: 20 },
    ];

    const result = validateLayoutConstraints(draft);

    expect(result.blockingErrors).toContain('Shareholder rows exceed the Form 1-2 template limit.');
  });

  it('blocks export when board member rows exceed the template limit', () => {
    const draft = createEmptyCaseDraft();
    draft.boardMembers = [
      { name: 'A', nationality: 'JP', address: 'x', position: 'CEO' },
      { name: 'B', nationality: 'TW', address: 'y', position: 'COO' },
    ];

    const result = validateLayoutConstraints(draft);

    expect(result.blockingErrors).toContain('Board member rows exceed the Form 1-2 template limit.');
  });

  it('blocks export when resume history rows exceed the template limit', () => {
    const draft = createEmptyCaseDraft();
    draft.resume.academicHistory = Array.from({ length: 7 }, (_, index) => ({
      year: `20${index}`,
      month: '04',
      content: `Academic row ${index}`,
    }));

    const result = validateLayoutConstraints(draft);

    expect(result.blockingErrors).toContain('Academic history rows exceed the Form 3 template limit.');
  });

  it('reconciles financial totals and returns clear errors when mismatched', () => {
    const draft = createEmptyCaseDraft();
    draft.profitPlan.years.year1.sales = 1000;
    draft.profitPlan.years.year1.costOfGoodsSold = 400;
    draft.profitPlan.years.year1.grossProfit = 700;

    const result = validateFinancialPlan(draft);

    expect(result.errors).toContain('Year 1 gross profit does not match sales minus cost of goods sold.');
  });

  it('flags SG&A subtotal mismatches against detailed expense fields', () => {
    const draft = createEmptyCaseDraft();
    draft.profitPlan.years.year1.sellingGeneralAdministrativeExpenses = 100;
    draft.profitPlan.years.year1.rentUtilitiesInternet = 10;
    draft.profitPlan.years.year1.advertisingExpense = 10;
    draft.profitPlan.years.year1.businessConsignmentExpense = 10;
    draft.profitPlan.years.year1.suppliesExpense = 10;
    draft.profitPlan.years.year1.travelTransportationExpense = 10;
    draft.profitPlan.years.year1.directorSalary = 10;
    draft.profitPlan.years.year1.employeeSalary = 10;
    draft.profitPlan.years.year1.legalWelfareExpense = 10;
    draft.profitPlan.years.year1.otherExpense = 10;

    const result = validateFinancialPlan(draft);

    expect(result.errors).toContain('Year 1 SG&A does not match the sum of detailed expense fields.');
  });
});
