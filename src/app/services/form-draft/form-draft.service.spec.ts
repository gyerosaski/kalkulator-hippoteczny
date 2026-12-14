import { TestBed } from '@angular/core/testing';

import { FormDraft } from '../../model';
import { FormService } from '../form/form';
import { storageKeyForStoreFile } from '../platform/local-storage-store';
import { FormDraftService } from './form-draft.service';

const DRAFT_STORE_KEY = storageKeyForStoreFile('draft.json');

function storedDraft(): FormDraft | undefined {
  const raw = localStorage.getItem(DRAFT_STORE_KEY);
  return raw ? (JSON.parse(raw) as { draft?: FormDraft }).draft : undefined;
}

describe('FormDraftService', () => {
  let formService: FormService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    formService = TestBed.inject(FormService);
  });

  afterEach(() => localStorage.clear());

  it('przywraca szkic z poprzedniej sesji wraz z wczytaną kalkulacją', async () => {
    const data = formService.form.getRawValue();
    const draft: FormDraft = {
      data: { ...data, basicData: { ...data.basicData, loanAmount: 321_000 } },
      loadedCalculationName: 'Oferta A',
      loadedCalculationSnapshot: JSON.stringify(data),
    };
    localStorage.setItem(DRAFT_STORE_KEY, JSON.stringify({ draft }));

    await TestBed.inject(FormDraftService).initialize();

    expect(formService.form.controls.basicData.controls.loanAmount.value).toBe(321_000);
    expect(formService.loadedCalculationName()).toBe('Oferta A');
    expect(formService.isLoadedCalculationModified()).toBe(true);
  });

  it('bez szkicu formularz zostaje z wartościami domyślnymi', async () => {
    const defaults = formService.form.getRawValue();

    await TestBed.inject(FormDraftService).initialize();

    expect(formService.form.getRawValue()).toEqual(defaults);
  });

  it('zapisuje szkic po zmianie formularza', async () => {
    await TestBed.inject(FormDraftService).initialize();

    formService.form.controls.basicData.controls.loanAmount.setValue(345_000);
    TestBed.tick();
    await new Promise((resolve) => setTimeout(resolve, 400));

    expect(storedDraft()?.data.basicData.loanAmount).toBe(345_000);
  });
});
