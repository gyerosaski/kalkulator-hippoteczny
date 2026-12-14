import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  signal,
  viewChild,
} from '@angular/core';

import { IconInfoComponent } from '../../icons/icon-info/icon-info.component';

let nextTooltipNumber = 0;

/** Odstęp dymka od ikony i minimalny margines od krawędzi okna (px). */
const BUBBLE_OFFSET = 8;
const VIEWPORT_MARGIN = 150;
/** Szacowana wysokość dymka — poniżej tej ilości miejsca pod ikoną dymek otwiera się nad nią. */
const ESTIMATED_BUBBLE_HEIGHT = 120;

/**
 * Podpowiedź kontekstowa: ikona informacji z dymkiem pokazywanym po najechaniu kursorem
 * i przy fokusie z klawiatury. Dymek ma pozycję `fixed`, więc nie jest ucinany przez
 * kontenery z `overflow: hidden` (np. zwijane sekcje formularza). Treść dymka opisuje
 * przycisk (`aria-describedby`).
 */
@Component({
  selector: 'ui-info-tip',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconInfoComponent],
  templateUrl: './info-tip.component.html',
  styleUrl: './info-tip.component.scss',
  host: {
    '(mouseenter)': 'show()',
    '(mouseleave)': 'hide()',
  },
})
export class InfoTipComponent {
  /** Treść podpowiedzi. */
  readonly text = input.required<string>();
  /** Czego dotyczy podpowiedź — nazwa dostępna przycisku („Pomoc: …”). */
  readonly subject = input.required<string>();

  protected readonly tooltipId = `info-tip-${++nextTooltipNumber}`;
  protected readonly visible = signal(false);
  protected readonly top = signal(0);
  protected readonly left = signal(0);
  protected readonly opensAbove = signal(false);

  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');

  protected show(): void {
    const rect = this.trigger().nativeElement.getBoundingClientRect();
    const opensAbove = rect.bottom + BUBBLE_OFFSET + ESTIMATED_BUBBLE_HEIGHT > window.innerHeight;
    const center = rect.left + rect.width / 2;
    this.opensAbove.set(opensAbove);
    this.top.set(opensAbove ? rect.top - BUBBLE_OFFSET : rect.bottom + BUBBLE_OFFSET);
    this.left.set(Math.min(Math.max(center, VIEWPORT_MARGIN), window.innerWidth - VIEWPORT_MARGIN));
    this.visible.set(true);
  }

  protected hide(): void {
    this.visible.set(false);
  }
}
