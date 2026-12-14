import {
  MortgageFormRawValue,
  MortgageResults,
  OverheadCostKind,
  SavedCalculationMetadata,
} from '../model';

/**
 * Skalary zapisywane razem z kalkulacją na potrzeby listy „Twoje kalkulacje” (bez przeliczania).
 * Zwraca `undefined`, gdy wyników nie ma (np. formularz z błędami).
 */
export function buildSavedCalculationMetadata(
  formData: MortgageFormRawValue,
  results: MortgageResults | null,
  hasErrors: boolean,
): SavedCalculationMetadata | undefined {
  if (!results) return undefined;
  const overheadCostTotal = (kind: OverheadCostKind): number =>
    results.totals.overheadCostsBreakdown
      .filter((item) => item.kind === kind)
      .reduce((sum, item) => sum + item.value, 0);

  return {
    firstInstallment: results.firstInstallment?.rate ?? 0,
    totalInterest: results.totals.totalInterest,
    totalCosts: results.totals.overheadCosts,
    commission: overheadCostTotal(OverheadCostKind.LOAN_COMMISSION),
    appraisalFee: overheadCostTotal(OverheadCostKind.APPRAISAL_FEE),
    totalOverpayments: results.totals.prepayments,
    totalPayments: results.totals.totalAllPayments,
    overpaymentsEnabled: formData.prepayments.enabled,
    trancheCount: formData.tranches.enabled ? formData.tranches.fields.tranches.length : 1,
    hasErrors,
  };
}
