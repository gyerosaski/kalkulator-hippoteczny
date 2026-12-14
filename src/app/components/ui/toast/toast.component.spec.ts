import { TestBed } from '@angular/core/testing';

import { ToastVariant } from '../../../model';
import { ToastService } from '../../../services/toast/toast.service';
import { ToastComponent } from './toast.component';

describe('ToastComponent — dostępność', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    TestBed.inject(ToastService).dismiss();
    vi.useRealTimers();
  });

  it('live-region istnieje od pierwszego renderu, a treść pojawia się w nim później', async () => {
    await TestBed.configureTestingModule({ imports: [ToastComponent] }).compileComponents();
    const toastService = TestBed.inject(ToastService);
    const fixture = TestBed.createComponent(ToastComponent);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const region = element.querySelector<HTMLElement>('.toast-region');
    expect(region?.getAttribute('role')).toBe('status');
    expect(region?.textContent?.trim()).toBe('');

    toastService.show('Zapisano kalkulację');
    fixture.detectChanges();

    expect(region?.textContent).toContain('Zapisano kalkulację');
    expect(region?.querySelector('.toast-notification')).not.toBeNull();
  });

  it('powiadomienie o błędzie ma rolę alert i assertive', async () => {
    await TestBed.configureTestingModule({ imports: [ToastComponent] }).compileComponents();
    const toastService = TestBed.inject(ToastService);
    const fixture = TestBed.createComponent(ToastComponent);

    toastService.show('Nie udało się zapisać', ToastVariant.ERROR);
    fixture.detectChanges();

    const region = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
      '.toast-region',
    );
    expect(region?.getAttribute('role')).toBe('alert');
    expect(region?.getAttribute('aria-live')).toBe('assertive');
  });
});
