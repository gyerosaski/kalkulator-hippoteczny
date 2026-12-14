import { Component, ChangeDetectionStrategy, input, output, computed } from '@angular/core';
import { DonutSlice, LEGEND_TOTAL_ACTIVE } from '../../../model';

let nextDonutId = 0;

@Component({
  selector: 'ui-donut',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './donut.component.html',
  styleUrl: './donut.component.scss',
})
export class DonutComponent {
  data = input.required<DonutSlice[]>();
  size = input<number>(200);
  thickness = input<number>(24);
  centerLabel = input<string>('');
  centerValue = input<string>('');
  activeLabel = input<string | null>(null);
  chartTitle = input<string>('');
  chartDescription = input<string>('');

  sliceHover = output<string | null>();

  protected readonly chartTitleId = `donut-title-${++nextDonutId}`;
  protected readonly chartDescriptionId = `donut-desc-${nextDonutId}`;

  protected readonly resolvedChartTitle = computed(
    () => this.chartTitle() || this.centerLabel() || 'Wykres pierścieniowy',
  );

  protected readonly resolvedChartDescription = computed(() => {
    const customDescription = this.chartDescription();
    if (customDescription) return customDescription;
    const data = this.data();
    if (data.length === 0) return 'Brak danych do wyświetlenia.';
    const formatter = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 2 });
    const parts = data.map((slice) => `${slice.label}: ${formatter.format(slice.value)} zł`);
    return `Podział wartości — ${parts.join(', ')}.`;
  });

  /** Ile px grubości dodajemy aktywnemu wycinkowi przy najechaniu. */
  readonly activeStrokeBoost = 6;

  protected readonly isAllActive = computed(() => this.activeLabel() === LEGEND_TOTAL_ACTIVE);

  // TODO: Meaningful variable names
  r = computed(() => (this.size() - this.thickness() - this.activeStrokeBoost) / 2);
  c = computed(() => this.size() / 2);
  circ = computed(() => 2 * Math.PI * this.r());

  slices = computed(() => {
    const data = this.data();
    const total = data.reduce((sum, slice) => sum + slice.value, 0) || 1;
    let accumulated = 0;
    return data.map((slice) => {
      const length = (slice.value / total) * this.circ();
      const out = { slice, dasharray: `${length} ${this.circ() - length}`, offset: -accumulated };
      accumulated += length;
      return out;
    });
  });
}
