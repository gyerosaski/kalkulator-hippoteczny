import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Pusty stan listy lub widoku: ikona (`[slot=icon]`), tytuł, opis (domyślna treść) i opcjonalne
 * akcje (`[slot=actions]`).
 */
@Component({
  selector: 'ui-empty-state',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './empty-state.component.html',
  styleUrl: './empty-state.component.scss',
})
export class EmptyStateComponent {
  readonly heading = input.required<string>();
}
