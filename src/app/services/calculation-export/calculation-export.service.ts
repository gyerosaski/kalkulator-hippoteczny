import { inject, Injectable } from '@angular/core';

import { ExportFormat, ExportScope, ExportSelection, SavedCalculationRecord } from '../../model';
import { buildMortgageInputs } from '../../helpers/mortgage-inputs.helper';
import { buildScheduleCsv } from '../../helpers/csv-export.helper';
import { CalculationsStoreService } from '../calculations-store/calculations-store.service';
import { CalculatorService } from '../calculator/calculator.service';

/** Eksport kalkulacji do pliku — parametry (JSON) albo harmonogram spłaty (CSV/JSON). */
@Injectable({ providedIn: 'root' })
export class CalculationExportService {
  private readonly calculationsStore = inject(CalculationsStoreService);
  private readonly calculatorService = inject(CalculatorService);

  /**
   * Zapisuje eksport zgodnie z wybranym zakresem i formatem; harmonogram jest przeliczany
   * z parametrów kalkulacji.
   * @returns ścieżka zapisanego pliku albo `null`, gdy użytkownik anulował zapis.
   */
  export(record: SavedCalculationRecord, selection: ExportSelection): Promise<string | null> {
    if (selection.scope === ExportScope.PARAMETERS) {
      return this.calculationsStore.exportToFile(record);
    }
    const schedule = this.calculatorService.compute(buildMortgageInputs(record.data)).schedule;
    return selection.format === ExportFormat.CSV
      ? this.calculationsStore.exportCsvToFile(
          `${record.name}.csv`,
          buildScheduleCsv(schedule),
          'Zapisz harmonogram do pliku CSV',
        )
      : this.calculationsStore.exportJsonToFile(
          `${record.name}.json`,
          JSON.stringify(schedule, null, 2),
          'Zapisz harmonogram do pliku JSON',
        );
  }
}
