import { Component, ChangeDetectionStrategy, input } from '@angular/core';

@Component({
  selector: 'ui-section',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './section.component.html',
  styleUrl: './section.component.scss',
  host: {
    /* Statyczny atrybut `title` z szablonu zostaje na hoście i wywołuje natywną
       podpowiedź przeglądarki nad elementami potomnymi. */
    '[attr.title]': 'null',
  },
})
export class SectionComponent {
  readonly title = input<string>('');
}
