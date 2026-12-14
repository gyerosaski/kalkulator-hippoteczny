import { AbstractControl, FormGroup, ValidationErrors } from '@angular/forms';

import {
  FormError,
  FormErrorSection,
  FormFieldReference,
  FormSectionId,
  MortgageFormGroup,
} from '../model';

function formatNumber(value: number): string {
  return value.toLocaleString('pl-PL');
}

/** Komunikat dla błędu walidatora pola (`required`, `min`, `max`); `null` dla innych błędów. */
function fieldErrorMessage(errors: ValidationErrors): string | null {
  if (errors['required']) return 'Uzupełnij to pole.';
  const minError = errors['min'] as { min: number } | undefined;
  if (minError) {
    if (minError.min === 0) return 'Wartość nie może być ujemna.';
    if (minError.min > 0 && minError.min < 1) return 'Wartość musi być większa od zera.';
    return `Wartość nie może być mniejsza niż ${formatNumber(minError.min)}.`;
  }
  const maxError = errors['max'] as { max: number } | undefined;
  if (maxError) return `Wartość nie może być większa niż ${formatNumber(maxError.max)}.`;
  return null;
}

/**
 * Buduje błędy pojedynczych pól formularza (walidatory pól), których nie opisują walidacje
 * krzyżowe. Pola wyłączone (np. w wyłączonej sekcji) nie są brane pod uwagę.
 */
export class FormFieldErrorsCollector {
  private readonly errors: FormError[] = [];

  constructor(private readonly form: FormGroup<MortgageFormGroup>) {}

  collect(): FormError[] {
    this.collectBasicData();
    this.collectRatePeriods();
    this.collectTranches();
    this.collectPrepayments();
    this.collectOverheadCosts();
    return this.errors;
  }

  private add(control: AbstractControl, field: FormFieldReference): void {
    if (control.disabled || !control.errors) return;
    const message = fieldErrorMessage(control.errors);
    if (!message) return;
    this.errors.push({
      section: field.section,
      message,
      fieldLabel: field.label,
      fieldNum: field.fieldNum,
      fieldId: field.navigationTarget.focusElementId ?? field.label,
      navigationTarget: field.navigationTarget,
    });
  }

  private collectBasicData(): void {
    const controls = this.form.controls.basicData.controls;
    const basicDataField = (label: string, fieldNum: string, focusElementId: string) => ({
      section: FormErrorSection.BASIC_DATA,
      label,
      fieldNum,
      navigationTarget: { sectionId: FormSectionId.BASIC_DATA, focusElementId },
    });
    this.add(
      controls.propertyValue,
      basicDataField('Wartość nieruchomości', '1', 'property-value'),
    );
    this.add(controls.loanAmount, basicDataField('Kwota kredytu', '2', 'loan-amount'));
    this.add(controls.ltv, basicDataField('LTV', '3', 'ltv'));
    this.add(controls.loanPeriod, basicDataField('Okres kredytowania', '4', 'loan-period'));
    this.add(controls.startDate, basicDataField('Data uruchomienia kredytu', '5', 'start-date'));
    this.add(
      controls.capitalStartDate,
      basicDataField('Początek spłat kapitału', '6', 'capital-start-date'),
    );
  }

  private collectRatePeriods(): void {
    this.form.controls.ratePeriods.controls.items.controls.forEach((period, index) => {
      const ratePeriodField = (label: string, focusElementId: string) => ({
        section: FormErrorSection.RATE_PERIODS,
        label: `Okres ${index + 1} · ${label}`,
        navigationTarget: { sectionId: FormSectionId.RATE_PERIODS, focusElementId },
      });
      const idPrefix = `rate-period-${index}`;
      this.add(period.controls.from, ratePeriodField('Data początku', `${idPrefix}-from`));
      this.add(
        period.controls.referenceIndex,
        ratePeriodField('Wskaźnik referencyjny', `${idPrefix}-reference-index`),
      );
      this.add(period.controls.margin, ratePeriodField('Marża', `${idPrefix}-margin`));
      this.add(period.controls.nominalRate, ratePeriodField('Oprocentowanie', `${idPrefix}-rate`));
    });
  }

  /** kwoty i opłaty transz opisują osobne komunikaty panelu błędów — tu tylko daty */
  private collectTranches(): void {
    this.form.controls.tranches.controls.fields.controls.tranches.controls.forEach(
      (tranche, index) => {
        this.add(tranche.controls.date, {
          section: FormErrorSection.TRANCHES,
          label: `Transza ${index + 1} · Data uruchomienia`,
          navigationTarget: {
            sectionId: FormSectionId.TRANCHES,
            focusElementId: `tranche-${index}-date`,
          },
        });
      },
    );
  }

  /** ujemne kwoty nadpłat i docelowej raty opisują walidacje krzyżowe — tu pozostałe pola */
  private collectPrepayments(): void {
    const fields = this.form.controls.prepayments.controls.fields.controls;
    const prepaymentField = (label: string, subsectionKey: string, focusElementId: string) => ({
      section: FormErrorSection.PREPAYMENTS,
      label,
      navigationTarget: { sectionId: FormSectionId.PREPAYMENTS, subsectionKey, focusElementId },
    });

    fields.prepaymentRules.controls.items.controls.forEach((rule, index) => {
      const idPrefix = `prepayment-${index}`;
      const label = (fieldLabel: string) => `Nadpłata ${index + 1} · ${fieldLabel}`;
      this.add(
        rule.controls.frequency,
        prepaymentField(
          label('Jak często nadpłacasz?'),
          'prepaymentRules',
          `${idPrefix}-frequency`,
        ),
      );
      this.add(
        rule.controls.from,
        prepaymentField(label('Data nadpłaty od'), 'prepaymentRules', `${idPrefix}-from`),
      );
      this.add(
        rule.controls.to,
        prepaymentField(label('Data nadpłaty do'), 'prepaymentRules', `${idPrefix}-to`),
      );
      this.add(
        rule.controls.effect,
        prepaymentField(label('Skutek nadpłaty'), 'prepaymentRules', `${idPrefix}-effect`),
      );
    });

    const targetInstallment = fields.targetInstallment.controls;
    this.add(
      targetInstallment.from,
      prepaymentField('Docelowa rata · Data od', 'targetInstallment', 'target-installment-from'),
    );
    this.add(
      targetInstallment.to,
      prepaymentField('Docelowa rata · Data do', 'targetInstallment', 'target-installment-to'),
    );
    this.add(
      targetInstallment.effect,
      prepaymentField(
        'Docelowa rata · Skutek nadpłaty',
        'targetInstallment',
        'target-installment-effect',
      ),
    );

    const earlyRepaymentCommission = fields.earlyRepaymentCommission.controls;
    this.add(
      earlyRepaymentCommission.ratePct,
      prepaymentField(
        'Wysokość prowizji za wcześniejszą spłatę',
        'earlyRepaymentCommission',
        'early-repayment-rate',
      ),
    );
    this.add(
      earlyRepaymentCommission.validUntil,
      prepaymentField(
        'Bank pobiera prowizję do',
        'earlyRepaymentCommission',
        'early-repayment-valid-until',
      ),
    );
  }

  private collectOverheadCosts(): void {
    const fields = this.form.controls.overheadCosts.controls.fields.controls;
    const overheadCostField = (label: string, subsectionKey: string, focusElementId: string) => ({
      section: FormErrorSection.OVERHEAD_COSTS,
      label,
      navigationTarget: { sectionId: FormSectionId.OVERHEAD_COSTS, subsectionKey, focusElementId },
    });

    this.add(
      fields.commission.controls.commissionValue,
      overheadCostField('Prowizja za udzielenie', 'commission', 'commission-value'),
    );
    this.add(
      fields.appraisal.controls.appraisalFee,
      overheadCostField('Opłata za wycenę', 'appraisal', 'appraisal-fee'),
    );
    this.add(
      fields.bridge.controls.bridgeRateIncrease,
      overheadCostField(
        'Ubezpieczenie pomostowe · podwyżka oprocentowania',
        'bridge',
        'bridge-rate-increase',
      ),
    );
    this.add(
      fields.bridge.controls.bridgeMonths,
      overheadCostField('Ubezpieczenie pomostowe · liczba miesięcy', 'bridge', 'bridge-months'),
    );
    this.add(
      fields.propertyInsurance.controls.propInsValue,
      overheadCostField(
        'Ubezpieczenie nieruchomości · wartość składki',
        'propertyInsurance',
        'prop-ins-value',
      ),
    );
    this.add(
      fields.lowEquityInsurance.controls.lowEquityRateIncrease,
      overheadCostField(
        'Ubezpieczenie niskiego wkładu · podwyżka oprocentowania',
        'lowEquityInsurance',
        'low-equity-rate-increase',
      ),
    );
    this.add(
      fields.lifeInsurance.controls.lifeInsValue,
      overheadCostField(
        'Ubezpieczenie na życie · wartość składki',
        'lifeInsurance',
        'life-ins-value',
      ),
    );
    this.add(
      fields.jobLossInsurance.controls.jobLossInsValue,
      overheadCostField(
        'Ubezpieczenie od utraty pracy · wartość składki',
        'jobLossInsurance',
        'job-loss-ins-value',
      ),
    );
    fields.additionalCosts.controls.items.controls.forEach((additionalCost, index) => {
      this.add(
        additionalCost.controls.value,
        overheadCostField(
          `Koszt dodatkowy ${index + 1} · wartość`,
          'additionalCosts',
          `additional-cost-${index}-value`,
        ),
      );
    });
    this.add(
      fields.promoRate.controls.promoRateDecrease,
      overheadCostField(
        'Promocja oprocentowania · obniżka oprocentowania',
        'promoRate',
        'promo-rate-decrease',
      ),
    );
  }
}
