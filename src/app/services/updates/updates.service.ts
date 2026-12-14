import { Injectable, signal } from '@angular/core';
import { check, type Update } from '@tauri-apps/plugin-updater';
import { relaunch } from '@tauri-apps/plugin-process';

import { isTauriRuntime } from '../platform/is-tauri';

/**
 * Obsługa auto-aktualizacji przez `tauri-plugin-updater`.
 *
 * Podpisane artefakty i plik `latest.json` publikuje workflow wydania; aplikacja sprawdza
 * aktualizację na żądanie użytkownika i po potwierdzeniu pobiera oraz instaluje nową wersję.
 * Poza środowiskiem Tauri (dev w przeglądarce) sprawdzanie jest niedostępne.
 */
@Injectable({ providedIn: 'root' })
export class UpdatesService {
  readonly isSupported = isTauriRuntime();

  private readonly checking = signal(false);
  private readonly installing = signal(false);
  private readonly upToDate = signal(false);
  private readonly available = signal<string | null>(null);
  private readonly failed = signal(false);
  private pendingUpdate: Update | null = null;

  readonly isChecking = this.checking.asReadonly();
  readonly isInstalling = this.installing.asReadonly();
  readonly isUpToDate = this.upToDate.asReadonly();
  readonly availableVersion = this.available.asReadonly();
  readonly hasError = this.failed.asReadonly();

  async checkForUpdates(): Promise<void> {
    if (!this.isSupported || this.checking() || this.installing()) return;
    this.checking.set(true);
    this.upToDate.set(false);
    this.available.set(null);
    this.failed.set(false);
    this.pendingUpdate = null;
    try {
      const update = await check();
      if (update) {
        this.pendingUpdate = update;
        this.available.set(update.version);
      } else {
        this.upToDate.set(true);
      }
    } catch {
      this.failed.set(true);
    } finally {
      this.checking.set(false);
    }
  }

  async installUpdate(): Promise<void> {
    if (!this.pendingUpdate || this.installing() || this.checking()) return;
    this.installing.set(true);
    this.failed.set(false);
    try {
      await this.pendingUpdate.downloadAndInstall();
      await relaunch();
    } catch {
      this.failed.set(true);
    } finally {
      this.installing.set(false);
    }
  }
}
