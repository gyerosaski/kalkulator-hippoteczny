import { Component, ChangeDetectionStrategy, input } from '@angular/core';

import { InfoTipComponent } from '../info-tip/info-tip.component';

@Component({
  selector: 'ui-field',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [InfoTipComponent],
  templateUrl: './field.component.html',
})
export class FieldComponent {
  label = input.required<string>();
  num = input<string>('');
  hint = input<string>('');
  inputId = input<string>('');
  /** Podpowiedź kontekstowa wyjaśniająca pojęcie (ikona informacji przy etykiecie). */
  help = input<string>('');
}
