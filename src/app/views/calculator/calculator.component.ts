import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';

import { ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { startWith } from 'rxjs';
import { BadgeVariant, ExportScope, MortgageResults, ToastVariant, YearGroup } from '../../model';
import { CalculatorService } from '../../services/calculator/calculator.service';
import { CalculatorStateService } from '../../services/calculator-state/calculator-state.service';
import { FormService } from '../../services/form/form';
import { UiStateService } from '../../services/ui-state/ui-state.service';
import { BasicDataFormComponent } from '../../components/form/basic-data-form/basic-data-form.component';
import { RatePeriodsFormComponent } from '../../components/form/rate-periods-form/rate-periods-form.component';
import { OverheadCostsFormComponent } from '../../components/form/overhead-costs-form/overhead-costs-form.component';
import { TranchesFormComponent } from '../../components/form/tranches-form/tranches-form.component';
import { PrepaymentsFormComponent } from '../../components/form/prepayments-form/prepayments-form.component';
import { ResultsDonutChartTotalComponent } from '../../components/results/results-donut-chart-total/results-donut-chart-total.component';
import { ResultsDonutChartInstallmentComponent } from '../../components/results/results-donut-chart-installment/results-donut-chart-installment.component';
import { ResultsTrendChartComponent } from '../../components/results/results-trend-chart/results-trend-chart.component';
import { ResultsRateChartComponent } from '../../components/results/results-rate-chart/results-rate-chart.component';
import { ResultsScheduleComponent } from '../../components/results/results-schedule/results-schedule.component';
import { ResultsErrorsComponent } from '../../components/errors/results-errors/results-errors.component';
import { buildMortgageInputs } from '../../helpers/mortgage-inputs.helper';
import { groupByYear } from '../../helpers/year-group.helper';
import { createCalculationId } from '../../helpers/saved-calculation-identity.helper';
import { SavedCalculationsStateService } from '../../services/saved-calculations-state/saved-calculations-state.service';
import { CalculationExportService } from '../../services/calculation-export/calculation-export.service';
import { ToastService } from '../../services/toast/toast.service';
import { confirmDialog } from '../../services/platform/platform-dialog';
import { SaveCalculationDialogComponent } from '../../dialogs/save-calculation/save-calculation-dialog.component';
import { ExportCalculationDialogComponent } from '../../dialogs/export-calculation/export-calculation-dialog.component';
import { ActionBarComponent } from '../../components/ui/action-bar/action-bar.component';
import { BadgeComponent } from '../../components/ui/badge/badge.component';
import { IconSaveComponent } from '../../components/icons/icon-save/icon-save.component';
import { IconExportComponent } from '../../components/icons/icon-export/icon-export.component';

@Component({
  selector: 'app-calculator',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    BasicDataFormComponent,
    RatePeriodsFormComponent,
    OverheadCostsFormComponent,
    TranchesFormComponent,
    PrepaymentsFormComponent,
    ResultsDonutChartTotalComponent,
    ResultsDonutChartInstallmentComponent,
    ResultsTrendChartComponent,
    ResultsRateChartComponent,
    ResultsScheduleComponent,
    ResultsErrorsComponent,
    SaveCalculationDialogComponent,
    ExportCalculationDialogComponent,
    ActionBarComponent,
    BadgeComponent,
    IconSaveComponent,
    IconExportComponent,
  ],
  templateUrl: './calculator.component.html',
  styleUrl: './calculator.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CalculatorComponent {
  private readonly calc = inject(CalculatorService);
  private readonly formService = inject(FormService);
  private readonly calculatorState = inject(CalculatorStateService);
  private readonly uiStateService = inject(UiStateService);
  private readonly savedCalculationsState = inject(SavedCalculationsStateService);
  private readonly calculationExportService = inject(CalculationExportService);
  private readonly toastService = inject(ToastService);
  private readonly saveDialog = viewChild.required(SaveCalculationDialogComponent);
  private readonly exportDialog = viewChild.required(ExportCalculationDialogComponent);

  protected readonly BadgeVariant = BadgeVariant;
  protected readonly loadedCalculationName = this.formService.loadedCalculationName;
  protected readonly isLoadedCalculationModified = this.formService.isLoadedCalculationModified;
  protected readonly hasUnsavedChanges = this.formService.hasUnsavedChanges;

  get form() {
    return this.formService.form;
  }

  /** Ostatnie poprawne wyniki — przy błędach formularza pozostają widoczne jako nieaktualne. */
  readonly results = signal<MortgageResults | null>(null);
  readonly yearlyGroups = signal<YearGroup[] | null>(null);
  /** Formularz ma błędy, a `results` pochodzą z jego ostatniego poprawnego stanu. */
  readonly resultsAreStale = signal(false);

  private readonly formColumn = viewChild<ElementRef<HTMLElement>>('formColumn');
  private readonly resultsColumn = viewChild<ElementRef<HTMLElement>>('resultsColumn');

  get loanAmount(): number | null {
    return this.formService.form.controls.basicData.controls.loanAmount.value ?? null;
  }

  get overheadCostsEnabled(): boolean {
    return this.formService.isOverheadCostsEnabled;
  }

  get prepaymentsEnabled(): boolean {
    return this.formService.isPrepaymentEnabled;
  }

  constructor() {
    this.recalculate();
    this.form.valueChanges
      .pipe(startWith(this.form.getRawValue()), takeUntilDestroyed())
      .subscribe(() => this.recalculate());

    afterNextRender(() => {
      const formElement = this.formColumn()?.nativeElement;
      if (formElement) {
        formElement.scrollTop = this.uiStateService.calculatorFormColumnScrollTop();
      }
      const resultsElement = this.resultsColumn()?.nativeElement;
      if (resultsElement) {
        resultsElement.scrollTop = this.uiStateService.calculatorResultsColumnScrollTop();
      }
    });
  }

  /** Zapisuje zmiany we wczytanej kalkulacji; bez wczytanej kalkulacji działa jak „Zapisz jako”. */
  protected async save(): Promise<void> {
    const savedName = await this.savedCalculationsState.saveCurrentFormToLoaded();
    if (savedName === null) {
      await this.saveAs();
      return;
    }
    this.toastService.show(`Zapisano zmiany w „${savedName}"`);
  }

  protected async saveAs(): Promise<void> {
    const defaultName =
      this.loadedCalculationName() ?? 'Kalkulacja ' + new Date().toLocaleDateString('pl-PL');
    const name = await this.saveDialog().open(defaultName);
    if (!name) return;

    if (await this.savedCalculationsState.hasCalculationNamed(name)) {
      const overwrite = await confirmDialog(
        `Istnieje już kalkulacja o nazwie "${name}". Czy chcesz ją nadpisać?`,
        { title: 'Nadpisać kalkulację?', kind: 'warning' },
      );
      if (!overwrite) return;
    }

    await this.savedCalculationsState.saveCurrentFormAs(name);
    this.toastService.show(`Zapisano kalkulację „${name}"`);
  }

  /** Eksport bieżącego formularza — parametrów lub harmonogramu (tylko dla poprawnego formularza). */
  protected async export(): Promise<void> {
    const selection = await this.exportDialog().open();
    if (!selection) return;
    if (selection.scope === ExportScope.SCHEDULE && this.form.invalid) {
      this.toastService.show(
        'Popraw błędy formularza, aby wyeksportować harmonogram',
        ToastVariant.ERROR,
      );
      return;
    }

    const now = new Date().toISOString();
    const record = {
      id: createCalculationId(),
      name: this.loadedCalculationName() ?? 'kalkulacja',
      createdAt: now,
      updatedAt: now,
      data: this.form.getRawValue(),
    };
    try {
      const savedPath = await this.calculationExportService.export(record, selection);
      if (savedPath) this.toastService.show('Wyeksportowano kalkulację');
    } catch {
      this.toastService.show('Nie udało się zapisać pliku', ToastVariant.ERROR);
    }
  }

  /** Druk (lub zapis do PDF) wyników — arkusz `@media print` ukrywa formularz i nawigację. */
  protected print(): void {
    window.print();
  }

  protected onFormColumnScroll(scrollTop: number): void {
    this.uiStateService.setCalculatorFormColumnScrollTop(scrollTop);
  }

  protected onResultsColumnScroll(scrollTop: number): void {
    this.uiStateService.setCalculatorResultsColumnScrollTop(scrollTop);
  }

  private recalculate() {
    if (this.form.valid) {
      const inputs = buildMortgageInputs(this.form.getRawValue());
      const computedResults = this.calc.compute(inputs);
      this.results.set(computedResults);
      this.yearlyGroups.set(groupByYear(computedResults.schedule));
      this.resultsAreStale.set(false);
      this.calculatorState.results.set(computedResults);
      this.uiStateService.clampSelectedMonth(computedResults.schedule.length);
    } else {
      // ostatnie poprawne wyniki zostają w widoku (przygaszone), ale nie są już bieżącym stanem
      this.resultsAreStale.set(true);
      this.calculatorState.results.set(null);
      this.uiStateService.clearSelectedMonth();
    }
  }
}
