import { TestBed } from '@angular/core/testing';

import { ToastVariant } from '../../model';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({});
    service = TestBed.inject(ToastService);
  });

  afterEach(() => vi.useRealTimers());

  it('powiadomienie o sukcesie znika samo', () => {
    service.show('Zapisano');
    vi.advanceTimersByTime(3200);

    expect(service.toast()).toBeNull();
  });

  it('powiadomienie o błędzie nie znika samo — tylko po zamknięciu', () => {
    service.show('Błąd zapisu', ToastVariant.ERROR);
    vi.advanceTimersByTime(60_000);

    expect(service.toast()?.message).toBe('Błąd zapisu');
    service.dismiss();
    expect(service.toast()).toBeNull();
  });

  it('powiadomienie z akcją zostaje dłużej, a akcja je zamyka', () => {
    const run = vi.fn();
    service.show('Usunięto', ToastVariant.SUCCESS, { label: 'Cofnij', run });

    vi.advanceTimersByTime(3200);
    expect(service.toast()?.action?.label).toBe('Cofnij');

    service.runAction();
    expect(run).toHaveBeenCalledTimes(1);
    expect(service.toast()).toBeNull();
  });
});
