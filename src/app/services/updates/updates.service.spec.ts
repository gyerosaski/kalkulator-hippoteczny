import { TestBed } from '@angular/core/testing';

import { UpdatesService } from './updates.service';

const { checkMock, relaunchMock, downloadAndInstallMock } = vi.hoisted(() => ({
  checkMock: vi.fn(),
  relaunchMock: vi.fn(),
  downloadAndInstallMock: vi.fn(),
}));

vi.mock('@tauri-apps/plugin-updater', () => ({ check: checkMock }));
vi.mock('@tauri-apps/plugin-process', () => ({ relaunch: relaunchMock }));

function setTauriRuntime(isAvailable: boolean): void {
  const windowRecord = window as unknown as Record<string, unknown>;
  if (isAvailable) {
    windowRecord['__TAURI_INTERNALS__'] = {};
  } else {
    delete windowRecord['__TAURI_INTERNALS__'];
  }
}

describe('UpdatesService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setTauriRuntime(true);
  });

  afterEach(() => {
    delete (window as unknown as Record<string, unknown>)['__TAURI_INTERNALS__'];
  });

  it('poza Tauri nie wykonuje sprawdzania aktualizacji', async () => {
    setTauriRuntime(false);
    const service = TestBed.inject(UpdatesService);

    await service.checkForUpdates();

    expect(service.isSupported).toBe(false);
    expect(checkMock).not.toHaveBeenCalled();
  });

  it('gdy brak nowszej wersji, ustawia stan aktualności', async () => {
    checkMock.mockResolvedValue(null);
    const service = TestBed.inject(UpdatesService);

    await service.checkForUpdates();

    expect(service.isUpToDate()).toBe(true);
    expect(service.availableVersion()).toBeNull();
    expect(service.hasError()).toBe(false);
  });

  it('udostępnia nową wersję i po instalacji uruchamia ponownie aplikację', async () => {
    checkMock.mockResolvedValue({
      version: '0.3.0',
      downloadAndInstall: downloadAndInstallMock,
    });
    downloadAndInstallMock.mockResolvedValue(undefined);
    relaunchMock.mockResolvedValue(undefined);
    const service = TestBed.inject(UpdatesService);

    await service.checkForUpdates();

    expect(service.availableVersion()).toBe('0.3.0');
    expect(service.isUpToDate()).toBe(false);

    await service.installUpdate();

    expect(downloadAndInstallMock).toHaveBeenCalledTimes(1);
    expect(relaunchMock).toHaveBeenCalledTimes(1);
    expect(service.isInstalling()).toBe(false);
  });

  it('raportuje błąd sprawdzania aktualizacji', async () => {
    checkMock.mockRejectedValue(new Error('offline'));
    const service = TestBed.inject(UpdatesService);

    await service.checkForUpdates();

    expect(service.hasError()).toBe(true);
    expect(service.isChecking()).toBe(false);
    expect(service.availableVersion()).toBeNull();
  });

  it('raportuje błąd instalacji bez ponownego uruchamiania', async () => {
    checkMock.mockResolvedValue({
      version: '0.3.0',
      downloadAndInstall: downloadAndInstallMock,
    });
    downloadAndInstallMock.mockRejectedValue(new Error('download failed'));
    const service = TestBed.inject(UpdatesService);
    await service.checkForUpdates();

    await service.installUpdate();

    expect(relaunchMock).not.toHaveBeenCalled();
    expect(service.hasError()).toBe(true);
    expect(service.isInstalling()).toBe(false);
  });
});
