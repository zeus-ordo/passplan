export type FinanceAssumptions = {
  year1Revenue: number;
  costRatio: number;
  fullTimeHeadcount: number;
  partTimeHeadcount: number;
  annualFullTimeCostPerPerson: number;
  annualPartTimeCostPerPerson: number;
  growthRateYear2: number;
  growthRateYear3: number;
  expenseProfile: 'lean' | 'standard' | 'aggressive';
};

type GeneratedYear = {
  sales: number;
  costOfGoodsSold: number;
  grossProfit: number;
  sellingGeneralAdministrativeExpenses: number;
  rentUtilitiesInternet: number;
  advertisingExpense: number;
  businessConsignmentExpense: number;
  suppliesExpense: number;
  travelTransportationExpense: number;
  directorSalary: number;
  employeeSalary: number;
  legalWelfareExpense: number;
  otherExpense: number;
  operatingProfit: number;
};

type GeneratedPlan = {
  year1: GeneratedYear;
  year2: GeneratedYear;
  year3: GeneratedYear;
};

const expenseProfiles = {
  lean: { rent: 0.08, advertising: 0.03, consignment: 0.02, supplies: 0.015, travel: 0.01, director: 0.08, welfare: 0.015, other: 0.01 },
  standard: { rent: 0.1, advertising: 0.05, consignment: 0.03, supplies: 0.02, travel: 0.015, director: 0.1, welfare: 0.02, other: 0.015 },
  aggressive: { rent: 0.12, advertising: 0.08, consignment: 0.04, supplies: 0.025, travel: 0.02, director: 0.12, welfare: 0.025, other: 0.02 },
} as const;

function round(value: number) {
  return Math.round(value);
}

function buildYear(sales: number, assumptions: FinanceAssumptions): GeneratedYear {
  const profile = expenseProfiles[assumptions.expenseProfile];
  const costOfGoodsSold = round(sales * assumptions.costRatio);
  const grossProfit = round(sales - costOfGoodsSold);
  const employeeSalary = round(
    assumptions.fullTimeHeadcount * assumptions.annualFullTimeCostPerPerson
      + assumptions.partTimeHeadcount * assumptions.annualPartTimeCostPerPerson,
  );
  const rentUtilitiesInternet = round(sales * profile.rent);
  const advertisingExpense = round(sales * profile.advertising);
  const businessConsignmentExpense = round(sales * profile.consignment);
  const suppliesExpense = round(sales * profile.supplies);
  const travelTransportationExpense = round(sales * profile.travel);
  const directorSalary = round(sales * profile.director);
  const legalWelfareExpense = round(employeeSalary * profile.welfare);
  const otherExpense = round(sales * profile.other);
  const sellingGeneralAdministrativeExpenses = round(
    rentUtilitiesInternet
      + advertisingExpense
      + businessConsignmentExpense
      + suppliesExpense
      + travelTransportationExpense
      + directorSalary
      + employeeSalary
      + legalWelfareExpense
      + otherExpense,
  );
  const operatingProfit = round(grossProfit - sellingGeneralAdministrativeExpenses);

  return {
    sales,
    costOfGoodsSold,
    grossProfit,
    sellingGeneralAdministrativeExpenses,
    rentUtilitiesInternet,
    advertisingExpense,
    businessConsignmentExpense,
    suppliesExpense,
    travelTransportationExpense,
    directorSalary,
    employeeSalary,
    legalWelfareExpense,
    otherExpense,
    operatingProfit,
  };
}

export function generateThreeYearFinancePlan(assumptions: FinanceAssumptions): GeneratedPlan {
  const year1Sales = round(assumptions.year1Revenue);
  const year2Sales = round(year1Sales * (1 + assumptions.growthRateYear2));
  const year3Sales = round(year2Sales * (1 + assumptions.growthRateYear3));

  return {
    year1: buildYear(year1Sales, assumptions),
    year2: buildYear(year2Sales, assumptions),
    year3: buildYear(year3Sales, assumptions),
  };
}
