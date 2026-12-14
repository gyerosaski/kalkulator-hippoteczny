import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Pasek akcji: karta z treścią po lewej (`[slot=start]`, np. nazwa i status) i przyciskami
 * po prawej (`[slot=end]`). Przy wąskim ekranie przyciski przechodzą pod treść.
 */
@Component({
  selector: 'ui-action-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './action-bar.component.html',
  styleUrl: './action-bar.component.scss',
})
export class ActionBarComponent {}
