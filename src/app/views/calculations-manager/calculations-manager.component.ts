import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  NgZone,
  OnInit,
  resource,
  signal,
  viewChild,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { confirmDialog } from '../../services/platform/platform-dialog';

import {
  AppRoute,
  BannerVariant,
  CalculationImportStatus,
  SavedCalculationRecord,
  SortDirection,
  ToastVariant,
} from '../../model';
import { SavedCalculation, SavedCalculationSortOption } from '../../model';
import { sortSavedCalculations } from '../../helpers/saved-calculation-sort.helper';
import { UiStateService } from '../../services/ui-state/ui-state.service';
import { CalculationsStoreService } from '../../services/calculations-store/calculations-store.service';
import { CalculatorStateService } from '../../services/calculator-state/calculator-state.service';
import { CalculationExportService } from '../../services/calculation-export/calculation-export.service';
import { SaveCalculationDialogComponent } from '../../dialogs/save-calculation/save-calculation-dialog.component';
import { RenameCalculationDialogComponent } from '../../dialogs/rename-calculation/rename-calculation-dialog.component';
import { DeleteCalculationDialogComponent } from '../../dialogs/delete-calculation/delete-calculation-dialog.component';
import { ExportCalculationDialogComponent } from '../../dialogs/export-calculation/export-calculation-dialog.component';
import { UnsavedChangesDialogComponent } from '../../dialogs/unsaved-changes/unsaved-changes-dialog.component';
import { FormService } from '../../services/form/form';
import {
  SavedCalculationsStateService,
  toSavedCalculation,
} from '../../services/saved-calculations-state/saved-calculations-state.service';
import { CalculationsListComponent } from '../../components/calculations/calculations-list/calculations-list.component';
import { SelectComponent } from '../../components/ui/select/select.component';
import { IconPlusComponent } from '../../components/icons/icon-plus/icon-plus.component';
import { IconDownloadComponent } from '../../components/icons/icon-download/icon-download.component';
import { IconSearchComponent } from '../../components/icons/icon-search/icon-search.component';
import { IconArrowUpComponent } from '../../components/icons/icon-arrow-up/icon-arrow-up.component';
import { CalculationsFooterComponent } from '../../components/calculations/calculations-footer/calculations-footer.component';
import { RelativeTimePipe } from '../../pipes/relative-time/relative-time.pipe';
import { ToastService } from '../../services/toast/toast.service';
import { IconSaveComponent } from '../../components/icons/icon-save/icon-save.component';
import { ViewHeaderComponent } from '../../components/ui/view-header/view-header.component';
import { BannerComponent } from '../../components/ui/banner/banner.component';

@Component({
  selector: 'app-calculations-manager',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './calculations-manager.component.html',
  styleUrl: './calculations-manager.component.scss',
  host: { '(scroll)': 'onScroll()' },
  imports: [
    ReactiveFormsModule,
    CalculationsListComponent,
    SelectComponent,
    SaveCalculationDialogComponent,
    RenameCalculationDialogComponent,
    DeleteCalculationDialogComponent,
    ExportCalculationDialogComponent,
    UnsavedChangesDialogComponent,
    IconPlusComponent,
    IconDownloadComponent,
    IconSearchComponent,
    IconArrowUpComponent,
    CalculationsFooterComponent,
    RelativeTimePipe,
    IconSaveComponent,
    ViewHeaderComponent,
    BannerComponent,
  ],
})
export class CalculationsManagerComponent implements OnInit {
  private readonly savedCalculationsStateService = inject(SavedCalculationsStateService);
  private readonly uiStateService = inject(UiStateService);
  private readonly calculationsStore = inject(CalculationsStoreService);
  private readonly calculatorState = inject(CalculatorStateService);
  private readonly calculationExportService = inject(CalculationExportService);
  private readonly formService = inject(FormService);
  private readonly router = inject(Router);
  private readonly ngZone = inject(NgZone);
  private readonly toastService = inject(ToastService);
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly saveDialog = viewChild.required(SaveCalculationDialogComponent);
  private readonly renameDialog = viewChild.required(RenameCalculationDialogComponent);
  private readonly deleteDialog = viewChild.required(DeleteCalculationDialogComponent);
  private readonly exportDialog = viewChild.required(ExportCalculationDialogComponent);
  private readonly unsavedChangesDialog = viewChild.required(UnsavedChangesDialogComponent);

  private readonly sortOptions: { value: SavedCalculationSortOption; label: string }[] = [
    { value: SavedCalculationSortOption.UPDATED, label: 'ostatnio zmodyfikowane' },
    { value: SavedCalculationSortOption.CREATED, label: 'data utworzenia' },
    { value: SavedCalculationSortOption.NAME, label: 'nazwa' },
    { value: SavedCalculationSortOption.LOAN_AMOUNT, label: 'kwota kredytu' },
    { value: SavedCalculationSortOption.FIRST_INSTALLMENT, label: 'wysokość raty' },
  ];

  protected readonly sortOptionValues = this.sortOptions.map((option) => option.value);
  protected readonly sortOptionLabels = this.sortOptions.map((option) => option.label);

  protected readonly searchQuery = this.uiStateService.savedCalculationsSearchQuery;
  readonly activeSortControl = new FormControl<SavedCalculationSortOption>(
    this.uiStateService.savedCalculationsSortOption(),
    { nonNullable: true },
  );

  protected readonly sortDirection = this.uiStateService.savedCalculationsSortDirection;
  protected readonly SortDirection = SortDirection;
  protected readonly BannerVariant = BannerVariant;
  protected readonly isAnimatable = signal(false);

  constructor() {
    this.activeSortControl.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((sortOption) => this.uiStateService.setSavedCalculationsSortOption(sortOption));

    afterNextRender(() => {
      this.hostElement.nativeElement.scrollTop = this.uiStateService.calculationsManagerScrollTop();
    });

    afterNextRender(() => this.isAnimatable.set(true));
  }

  protected onScroll(): void {
    this.uiStateService.setCalculationsManagerScrollTop(this.hostElement.nativeElement.scrollTop);
  }

  protected readonly storePathResource = resource({
    loader: () => this.calculationsStore.getStorePath(),
  });

  readonly calculations = computed(() =>
    this.savedCalculationsStateService.records().map(toSavedCalculation),
  );

  readonly lastUpdatedAt = computed<Date | null>(() => {
    const items = this.calculations();
    if (!items.length) return null;
    return items.reduce(
      (latest, item) => (item.updatedAt > latest ? item.updatedAt : latest),
      items[0].updatedAt,
    );
  });

  readonly filteredCalculations = computed(() => {
    let items = this.calculations();
    const query = this.searchQuery().trim().toLowerCase();
    if (query) {
      items = items.filter((item) => item.name.toLowerCase().includes(query));
    }
    return sortSavedCalculations(
      items,
      this.uiStateService.savedCalculationsSortOption(),
      this.uiStateService.savedCalculationsSortDirection(),
    );
  });

  toggleSortDirection(): void {
    this.uiStateService.toggleSavedCalculationsSortDirection();
  }

  readonly hasActiveFilter = computed(() => !!this.searchQuery());
  readonly isLoading = this.savedCalculationsStateService.isLoading;

  readonly activeCalculationName = computed(() => this.formService.loadedCalculationName());
  /** Liczba kalkulacji w kopii zapasowej, gdy lista jest pusta — steruje banerem przywracania. */
  readonly backupRecordCount = this.savedCalculationsStateService.backupRecordCount;
  readonly isLoadedCalculationModified = computed(() =>
    this.formService.isLoadedCalculationModified(),
  );

  ngOnInit(): void {
    void this.savedCalculationsStateService.loadAll();
  }

  async loadCalculation(calculation: SavedCalculation): Promise<void> {
    const record = this.findRecord(calculation);
    if (!record) return;
    if (!(await this.confirmDiscardingUnsavedChanges())) return;
    this.ngZone.run(() => {
      this.formService.loadFromSavedCalculation(record.data, calculation.name);
    });
    await this.router.navigate([AppRoute.CALCULATOR]);
    this.toastService.show(`Wczytano kalkulację „${calculation.name}"`);
  }

  async startRename(calculation: SavedCalculation): Promise<void> {
    const takenNames = this.savedCalculationsStateService
      .records()
      .filter((record) => record.id !== calculation.id)
      .map((record) => record.name);
    const newName = await this.renameDialog().open(calculation.name, takenNames);
    if (!newName || newName === calculation.name) return;
    const renamed = await this.savedCalculationsStateService.rename(calculation.id, newName);
    if (!renamed) {
      this.toastService.show(`Kalkulacja o nazwie „${newName}" już istnieje`, ToastVariant.ERROR);
      return;
    }
    if (this.formService.loadedCalculationName() === calculation.name) {
      this.formService.loadedCalculationName.set(newName);
    }
    this.toastService.show(`Zmieniono nazwę na „${newName}"`);
  }

  async startDelete(calculation: SavedCalculation): Promise<void> {
    const record = this.findRecord(calculation);
    if (!record) return;
    const confirmed = await this.deleteDialog().open(calculation);
    if (!confirmed) return;
    await this.savedCalculationsStateService.remove(calculation.id);
    const wasLoaded = this.formService.loadedCalculationName() === calculation.name;
    if (wasLoaded) {
      this.formService.loadedCalculationName.set(null);
    }
    this.toastService.show(`Usunięto kalkulację „${calculation.name}"`, ToastVariant.SUCCESS, {
      label: 'Cofnij',
      run: () => void this.undoDelete(record, wasLoaded),
    });
  }

  private async undoDelete(record: SavedCalculationRecord, wasLoaded: boolean): Promise<void> {
    await this.savedCalculationsStateService.restoreDeleted(record);
    if (wasLoaded && this.formService.loadedCalculationName() === null) {
      this.formService.loadedCalculationName.set(record.name);
    }
    this.toastService.show(`Przywrócono kalkulację „${record.name}"`);
  }

  async duplicateCalculation(calculation: SavedCalculation): Promise<void> {
    const copyName = await this.savedCalculationsStateService.duplicate(calculation.id);
    if (copyName) {
      this.toastService.show(`Utworzono kopię „${copyName}"`);
    }
  }

  protected setSearchQuery(searchQuery: string): void {
    this.uiStateService.setSavedCalculationsSearchQuery(searchQuery);
  }

  clearFilters(): void {
    this.setSearchQuery('');
  }

  async navigateToNewCalculation(): Promise<void> {
    if (!(await this.confirmDiscardingUnsavedChanges())) return;
    this.formService.setDefaults();
    await this.router.navigate(['']);
  }

  async importFromFile(): Promise<void> {
    const { status, importedCount } = await this.savedCalculationsStateService.importFromFile();
    if (status === CalculationImportStatus.SUCCESS) {
      const message =
        importedCount === 1
          ? 'Zaimportowano kalkulację'
          : `Zaimportowano ${importedCount} kalkulacji`;
      this.toastService.show(message);
    } else if (status === CalculationImportStatus.INVALID_FILE) {
      this.toastService.show('Nieprawidłowy plik kalkulacji', ToastVariant.ERROR);
    }
  }

  async exportAll(): Promise<void> {
    const records = this.savedCalculationsStateService.records();
    await this.saveExportFile(
      () => this.calculationsStore.exportAllToFile(records),
      `Wyeksportowano ${records.length} kalkulacji`,
    );
  }

  async exportCalculation(calculation: SavedCalculation): Promise<void> {
    const record = this.findRecord(calculation);
    if (!record) return;

    const selection = await this.exportDialog().open();
    if (!selection) return;

    await this.saveExportFile(
      () => this.calculationExportService.export(record, selection),
      `Wyeksportowano kalkulację „${calculation.name}"`,
    );
  }

  async restoreBackup(): Promise<void> {
    const restoredCount = await this.savedCalculationsStateService.restoreBackup();
    this.toastService.show(
      restoredCount === 1
        ? 'Przywrócono kalkulację z kopii zapasowej'
        : `Przywrócono ${restoredCount} kalkulacji z kopii zapasowej`,
    );
  }

  async discardBackup(): Promise<void> {
    await this.savedCalculationsStateService.discardBackup();
  }

  async saveCurrentCalculation(calculation: SavedCalculation): Promise<void> {
    if (this.formService.loadedCalculationName() !== calculation.name) return;
    const savedName = await this.savedCalculationsStateService.saveCurrentFormToLoaded();
    if (savedName) {
      this.toastService.show(`Zapisano zmiany w „${savedName}"`);
    }
  }

  async saveAsNewCalculation(): Promise<void> {
    const defaultName = 'Kalkulacja ' + new Date().toLocaleDateString('pl-PL');
    const name = await this.saveDialog().open(defaultName);
    if (!name) return;

    if (await this.savedCalculationsStateService.hasCalculationNamed(name)) {
      const overwrite = await confirmDialog(
        `Istnieje już kalkulacja o nazwie "${name}". Czy chcesz ją nadpisać?`,
        { title: 'Nadpisać kalkulację?', kind: 'warning' },
      );
      if (!overwrite) return;
    }

    await this.savedCalculationsStateService.saveCurrentFormAs(name);
    this.toastService.show(`Zapisano kalkulację „${name}"`);
  }

  /** `true`, gdy formularz nie ma niezapisanych zmian albo użytkownik zgodził się je porzucić. */
  private async confirmDiscardingUnsavedChanges(): Promise<boolean> {
    if (!this.formService.hasUnsavedChanges()) return true;
    return this.unsavedChangesDialog().open(this.formService.loadedCalculationName());
  }

  private findRecord(calculation: SavedCalculation): SavedCalculationRecord | undefined {
    return this.savedCalculationsStateService
      .records()
      .find((record) => record.id === calculation.id);
  }

  /** zapis pliku eksportu; błąd zapisu (np. brak uprawnień do katalogu) kończy się komunikatem */
  private async saveExportFile(
    writeFile: () => Promise<string | null>,
    successMessage: string,
  ): Promise<void> {
    try {
      const savedPath = await writeFile();
      if (savedPath) this.toastService.show(successMessage);
    } catch {
      this.toastService.show('Nie udało się zapisać pliku', ToastVariant.ERROR);
    }
  }
}
