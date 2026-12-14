import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';

import { DialogSize, DialogVariant } from '../../model';
import { AbstractDialog } from '../../components/ui/dialog/abstract-dialog';
import { DialogComponent } from '../../components/ui/dialog/dialog.component';

/**
 * Potwierdzenie porzucenia niezapisanych zmian formularza przed operacją, która go zastąpi
 * (wczytanie innej kalkulacji, nowa kalkulacja). Obietnica zwraca `true`, gdy zmiany mają
 * zostać porzucone.
 */
@Component({
  selector: 'app-unsaved-changes-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DialogComponent],
  templateUrl: './unsaved-changes-dialog.component.html',
})
export class UnsavedChangesDialogComponent extends AbstractDialog<boolean> {
  protected readonly dialog = viewChild.required(DialogComponent);
  protected readonly DialogSize = DialogSize;
  protected readonly DialogVariant = DialogVariant;

  /** Nazwa wczytanej kalkulacji z niezapisanymi zmianami albo `null` dla nowej kalkulacji. */
  protected readonly calculationName = signal<string | null>(null);

  open(calculationName: string | null): Promise<boolean> {
    this.calculationName.set(calculationName);
    return this.beginInteraction(false);
  }
}
