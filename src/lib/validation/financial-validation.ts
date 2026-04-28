import type { CaseDraft } from '@/types/case';

export type FinancialValidationResult = {
  errors: string[];
};

export function validateFinancialPlan(input: CaseDraft): FinancialValidationResult {
  const errors: string[] = [];
  const entries = [
    ['Year 1', input.profitPlan.years.year1],
    ['Year 2', input.profitPlan.years.year2],
    ['Year 3', input.profitPlan.years.year3],
  ] as const;

  for (const [label, year] of entries) {
    const expectedGrossProfit = year.sales - year.costOfGoodsSold;
    if (year.grossProfit !== expectedGrossProfit) {
      errors.push(`${label} gross profit does not match sales minus cost of goods sold.`);
    }

    const expectedSgaSubtotal =
      year.rentUtilitiesInternet
      + year.advertisingExpense
      + year.businessConsignmentExpense
      + year.suppliesExpense
      + year.travelTransportationExpense
      + year.directorSalary
      + year.employeeSalary
      + year.legalWelfareExpense
      + year.otherExpense;
    if (year.sellingGeneralAdministrativeExpenses !== expectedSgaSubtotal) {
      errors.push(`${label} SG&A does not match the sum of detailed expense fields.`);
    }

    const expectedOperatingProfit = year.grossProfit - year.sellingGeneralAdministrativeExpenses;
    if (year.operatingProfit !== expectedOperatingProfit) {
      errors.push(`${label} operating profit does not match gross profit minus SG&A.`);
    }
  }

  return { errors };
}
