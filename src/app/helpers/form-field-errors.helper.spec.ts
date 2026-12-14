import { TestBed } from '@angular/core/testing';

import { FormErrorSection, FormSectionId } from '../model';
import { FormService } from '../services/form/form';
import { FormFieldErrorsCollector } from './form-field-errors.helper';

describe('FormFieldErrorsCollector', () => {
  let formService: FormService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    formService = TestBed.inject(FormService);
  });

  function collect() {
    return new FormFieldErrorsCollector(formService.form).collect();
  }

  it('dla poprawnego formularza nie zwraca błędów', () => {
    expect(collect()).toEqual([]);
  });

  it('opisuje przekroczenie maksimum z etykietą pola i celem nawigacji', () => {
    formService.form.controls.basicData.controls.ltv.setValue(120);

    expect(collect()).toEqual([
      {
        section: FormErrorSection.BASIC_DATA,
        message: 'Wartość nie może być większa niż 100.',
        fieldLabel: 'LTV',
        fieldNum: '3',
        fieldId: 'ltv',
        navigationTarget: { sectionId: FormSectionId.BASIC_DATA, focusElementId: 'ltv' },
      },
    ]);
  });

  it('numeruje pozycje list w etykiecie i identyfikatorze pola', () => {
    formService.ratePeriodsArray.at(0).controls.margin.setValue(60);

    const [error] = collect();

    expect(error.fieldLabel).toBe('Okres 1 · Marża');
    expect(error.navigationTarget?.focusElementId).toBe('rate-period-0-margin');
  });

  it('opisuje wartość ujemną i brak wymaganej wartości', () => {
    formService.form.controls.overheadCosts.controls.enabled.setValue(true);
    formService.overheadCostsGroup.controls.appraisal.controls.appraisalFee.setValue(-100);
    formService.form.controls.basicData.controls.startDate.setValue('');

    const messages = collect().map((error) => `${error.fieldLabel}: ${error.message}`);

    expect(messages).toContain('Data uruchomienia kredytu: Uzupełnij to pole.');
    expect(messages).toContain('Opłata za wycenę: Wartość nie może być ujemna.');
  });

  it('pomija pola wyłączonej sekcji', () => {
    formService.form.controls.overheadCosts.controls.enabled.setValue(true);
    formService.overheadCostsGroup.controls.appraisal.controls.appraisalFee.setValue(-100);
    formService.form.controls.overheadCosts.controls.enabled.setValue(false);

    expect(collect()).toEqual([]);
  });
});
