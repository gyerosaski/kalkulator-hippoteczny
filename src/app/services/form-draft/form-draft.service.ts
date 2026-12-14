import { DestroyRef, inject, Injectable, Injector } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { load } from '@tauri-apps/plugin-store';
import { debounceTime } from 'rxjs';

import { FormDraft, KeyValueStore } from '../../model';
import { FormService } from '../form/form';
import { isTauriRuntime } from '../platform/is-tauri';
import { LocalStorageStore } from '../platform/local-storage-store';

/**
 * Autozapis szkicu formularza kalkulatora: przy starcie aplikacji przywraca stan z poprzedniej
 * sesji (także niezapisaną, zmodyfikowaną kalkulację), a potem utrwala każdą zmianę formularza.
 * Dzięki temu zamknięcie okna nie gubi pracy.
 */
@Injectable({ providedIn: 'root' })
export class FormDraftService {
  private static readonly STORE_FILE_NAME = 'draft.json';
  private static readonly DRAFT_KEY = 'draft';
  private static readonly SAVE_DEBOUNCE_MS = 300;

  private readonly formService = inject(FormService);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private storePromise: Promise<KeyValueStore> | null = null;

  /** Przywraca szkic z poprzedniej sesji i włącza jego automatyczny zapis. */
  async initialize(): Promise<void> {
    await this.restore();
    this.startAutosave();
  }

  private async restore(): Promise<void> {
    try {
      const store = await this.getStore();
      const draft = await store.get<FormDraft>(FormDraftService.DRAFT_KEY);
      if (draft?.data) this.formService.restoreDraft(draft);
    } catch {
      // nieczytelny szkic (np. z niezgodnej wersji) — start od wartości domyślnych
      this.formService.setDefaults();
    }
  }

  private startAutosave(): void {
    toObservable(this.formService.draftState, { injector: this.injector })
      .pipe(debounceTime(FormDraftService.SAVE_DEBOUNCE_MS))
      .subscribe((draft) => void this.save(draft));

    // zamknięcie okna w trakcie odliczania debounce — zapis bez czekania
    const saveImmediately = () => void this.save(this.formService.draftState());
    window.addEventListener('pagehide', saveImmediately);
    this.destroyRef.onDestroy(() => window.removeEventListener('pagehide', saveImmediately));
  }

  private async save(draft: FormDraft): Promise<void> {
    try {
      const store = await this.getStore();
      await store.set(FormDraftService.DRAFT_KEY, draft);
      await store.save();
    } catch {
      // brak zapisu szkicu nie może blokować pracy z formularzem
    }
  }

  private getStore(): Promise<KeyValueStore> {
    if (!this.storePromise) {
      this.storePromise = isTauriRuntime()
        ? load(FormDraftService.STORE_FILE_NAME, { defaults: {}, autoSave: true })
        : Promise.resolve(new LocalStorageStore(FormDraftService.STORE_FILE_NAME, {}));
    }
    return this.storePromise;
  }
}
