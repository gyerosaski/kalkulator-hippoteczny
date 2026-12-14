import { Injectable, signal } from '@angular/core';

import { Toast, ToastAction, ToastVariant } from '../../model';

const TOAST_DURATION_MS = 3200;
/** Powiadomienie z akcją (np. „Cofnij”) zostaje dłużej, żeby zdążyć z niej skorzystać. */
const TOAST_WITH_ACTION_DURATION_MS = 6000;

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly activeToast = signal<Toast | null>(null);
  private toastTimeoutId: ReturnType<typeof setTimeout> | null = null;

  readonly toast = this.activeToast.asReadonly();

  /**
   * Pokazuje powiadomienie. Błędy nie znikają same — użytkownik zamyka je ręcznie.
   * @param action opcjonalna akcja w powiadomieniu (np. cofnięcie operacji).
   */
  show(message: string, variant: ToastVariant = ToastVariant.SUCCESS, action?: ToastAction): void {
    this.activeToast.set({ message, variant, action });
    this.clearTimer();
    if (variant === ToastVariant.ERROR) return;
    const duration = action ? TOAST_WITH_ACTION_DURATION_MS : TOAST_DURATION_MS;
    this.toastTimeoutId = setTimeout(() => this.activeToast.set(null), duration);
  }

  dismiss(): void {
    this.clearTimer();
    this.activeToast.set(null);
  }

  /** Uruchamia akcję powiadomienia i je zamyka. */
  runAction(): void {
    const action = this.activeToast()?.action;
    this.dismiss();
    action?.run();
  }

  private clearTimer(): void {
    if (this.toastTimeoutId !== null) clearTimeout(this.toastTimeoutId);
    this.toastTimeoutId = null;
  }
}
