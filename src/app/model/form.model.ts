import { FormArray, FormControl, FormGroup } from '@angular/forms';
import {
  CommissionCalcMethod,
  InsuranceCalcMethod,
  InsuranceFrequency,
  InstallmentType,
  LifeInsuranceCalcMethod,
  LoanPeriodUnit,
  OverheadCostKind,
  PrepaymentEffect,
  PrepaymentFrequency,
  RateType,
} from './mortgage.model';

export interface RatePeriodFormGroup {
  from: FormControl<string>;
  rateType: FormControl<RateType>;
  nominalRate: FormControl<number>;
  referenceIndex: FormControl<number>;
  margin: FormControl<number>;
}

export interface RatePeriodsSectionFormGroup {
  items: FormArray<FormGroup<RatePeriodFormGroup>>;
}

export interface TrancheFormGroup {
  amount: FormControl<number>;
  date: FormControl<string>;
  disbursementFee: FormControl<number>;
}

export interface PrepaymentRuleFormGroup {
  frequency: FormControl<PrepaymentFrequency>;
  from: FormControl<string>;
  to: FormControl<string>;
  amount: FormControl<number>;
  effect: FormControl<PrepaymentEffect>;
}

export interface TargetInstallmentFormGroup {
  targetRate: FormControl<number>;
  from: FormControl<string>;
  to: FormControl<string>;
  effect: FormControl<PrepaymentEffect>;
}

export interface EarlyRepaymentCommissionFormGroup {
  ratePct: FormControl<number>;
  validUntil: FormControl<string>;
}

export interface PrepaymentRulesSectionFormGroup {
  items: FormArray<FormGroup<PrepaymentRuleFormGroup>>;
}

export interface AdditionalCostFormGroup {
  name: FormControl<string>;
  frequency: FormControl<InsuranceFrequency>;
  calcMethod: FormControl<LifeInsuranceCalcMethod>;
  value: FormControl<number>;
  from: FormControl<string>;
  to: FormControl<string>;
}

export interface CommissionFormGroup {
  commissionValue: FormControl<number>;
  commissionCalcMethod: FormControl<CommissionCalcMethod>;
}

export interface AppraisalFormGroup {
  appraisalFee: FormControl<number>;
}

export interface BridgeInsuranceFormGroup {
  bridgeRateIncrease: FormControl<number>;
  bridgeMonths: FormControl<number>;
}

export interface PropertyInsuranceFormGroup {
  propInsFrequency: FormControl<InsuranceFrequency>;
  propInsCalcMethod: FormControl<InsuranceCalcMethod>;
  propInsValue: FormControl<number>;
  propInsFrom: FormControl<string>;
  propInsTo: FormControl<string>;
}

export interface LowEquityInsuranceFormGroup {
  lowEquityRateIncrease: FormControl<number>;
}

export interface LifeInsuranceFormGroup {
  lifeInsFrequency: FormControl<InsuranceFrequency>;
  lifeInsCalcMethod: FormControl<LifeInsuranceCalcMethod>;
  lifeInsValue: FormControl<number>;
  lifeInsFrom: FormControl<string>;
  lifeInsTo: FormControl<string>;
}

export interface JobLossInsuranceFormGroup {
  jobLossInsFrequency: FormControl<InsuranceFrequency>;
  jobLossInsCalcMethod: FormControl<LifeInsuranceCalcMethod>;
  jobLossInsValue: FormControl<number>;
  jobLossInsFrom: FormControl<string>;
  jobLossInsTo: FormControl<string>;
}

export interface AdditionalCostsSectionFormGroup {
  items: FormArray<FormGroup<AdditionalCostFormGroup>>;
}

export interface PromoRateFormGroup {
  promoRateDecrease: FormControl<number>;
  promoFrom: FormControl<string>;
  promoTo: FormControl<string>;
}

export interface OverheadCostsFormGroup {
  commission: FormGroup<CommissionFormGroup>;
  appraisal: FormGroup<AppraisalFormGroup>;
  bridge: FormGroup<BridgeInsuranceFormGroup>;
  propertyInsurance: FormGroup<PropertyInsuranceFormGroup>;
  lowEquityInsurance: FormGroup<LowEquityInsuranceFormGroup>;
  lifeInsurance: FormGroup<LifeInsuranceFormGroup>;
  jobLossInsurance: FormGroup<JobLossInsuranceFormGroup>;
  additionalCosts: FormGroup<AdditionalCostsSectionFormGroup>;
  promoRate: FormGroup<PromoRateFormGroup>;
}

export interface PrepaymentsFieldsFormGroup {
  prepaymentRules: FormGroup<PrepaymentRulesSectionFormGroup>;
  targetInstallment: FormGroup<TargetInstallmentFormGroup>;
  earlyRepaymentCommission: FormGroup<EarlyRepaymentCommissionFormGroup>;
}

export interface TranchesFieldsFormGroup {
  tranches: FormArray<FormGroup<TrancheFormGroup>>;
}

export interface ToggleableSectionFormGroup<
  T extends { [K in keyof T]: import('@angular/forms').AbstractControl },
> {
  enabled: FormControl<boolean>;
  fields: FormGroup<T>;
}

export interface BasicDataFormGroup {
  propertyValue: FormControl<number>;
  loanAmount: FormControl<number>;
  ltv: FormControl<number>;
  loanPeriod: FormControl<number>;
  loanPeriodUnit: FormControl<LoanPeriodUnit>; // Tylko na potrzeby prezentacji, wewnętrznie wartość przechowywana jest zawsze w miesiącach
  startDate: FormControl<string>;
  capitalStartDate: FormControl<string>;
  installmentType: FormControl<InstallmentType>;
}

export interface MortgageFormGroup {
  basicData: FormGroup<BasicDataFormGroup>;
  ratePeriods: FormGroup<RatePeriodsSectionFormGroup>;
  overheadCosts: FormGroup<ToggleableSectionFormGroup<OverheadCostsFormGroup>>;
  tranches: FormGroup<ToggleableSectionFormGroup<TranchesFieldsFormGroup>>;
  prepayments: FormGroup<ToggleableSectionFormGroup<PrepaymentsFieldsFormGroup>>;
}

/**
 * Migawka wartości formularza kalkulatora (`form.getRawValue()`) — dokładnie ten kształt
 * jest zapisywany jako `SavedCalculationRecord.data` i odtwarzany w widoku porównania.
 */
export type MortgageFormRawValue = ReturnType<FormGroup<MortgageFormGroup>['getRawValue']>;

/** Migawka wartości sekcji „Dane podstawowe” formularza kalkulatora. */
export type BasicDataRawValue = MortgageFormRawValue['basicData'];

/** Migawka wartości sekcji „Oprocentowanie” formularza kalkulatora. */
export type RatePeriodsRawValue = MortgageFormRawValue['ratePeriods'];

/** Migawka wartości pól sekcji „Koszty okołokredytowe i promocje” (bez flagi `enabled`). */
export type OverheadCostsRawValue = MortgageFormRawValue['overheadCosts']['fields'];

/** Migawka wartości pól sekcji „Transze” (bez flagi `enabled`). */
export type TranchesRawValue = MortgageFormRawValue['tranches']['fields'];

/** Migawka wartości pól sekcji „Nadpłaty” (bez flagi `enabled`). */
export type PrepaymentsRawValue = MortgageFormRawValue['prepayments']['fields'];

/** Szczegóły błędu walidacji krzyżowej `trancheSumMismatch` (suma transz ≠ kwota kredytu). */
export interface TrancheSumMismatchErrorDetails {
  expected: number;
  actual: number;
  diff: number;
}

/** Szczegóły błędu walidacji krzyżowej `capitalBeforeLastTranche`. */
export interface CapitalBeforeLastTrancheErrorDetails {
  lastTrancheDate: string;
}

/** Szczegóły błędu walidacji krzyżowej `capitalAfterLoanEnd` (karencja nie krótsza niż okres kredytu). */
export interface CapitalAfterLoanEndErrorDetails {
  loanEndDate: string;
}

/** Szczegóły błędów walidacji krzyżowej dotyczących pozycji list formularza (numeracja od 1). */
export interface ItemPositionsErrorDetails {
  positions: number[];
}

/** Szczegóły błędów walidacji dat w sekcji „Koszty okołokredytowe i promocje”. */
export interface OverheadCostDatesErrorDetails {
  kinds: OverheadCostKind[];
}

/** Szkic formularza kalkulatora utrwalany między uruchomieniami aplikacji. */
export interface FormDraft {
  data: MortgageFormRawValue;
  loadedCalculationName: string | null;
  /** Migawka wczytanej kalkulacji — podstawa wykrywania zmian po przywróceniu szkicu. */
  loadedCalculationSnapshot: string | null;
}
