import { Component, ChangeDetectionStrategy, input, output, computed } from '@angular/core';
import { DonutRenderedSlice, DonutSlice, LEGEND_TOTAL_ACTIVE } from '../../../model';
import { buildDonutSectorPath } from '../../../helpers/donut-geometry.helper';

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

  /** Promień linii środkowej pierścienia — z zapasem na pogrubienie aktywnego wycinka. */
  protected readonly ringCenterRadius = computed(
    () => (this.size() - this.thickness() - this.activeStrokeBoost) / 2,
  );

  protected readonly centerCoordinate = computed(() => this.size() / 2);

  protected readonly slices = computed<DonutRenderedSlice[]>(() => {
    const data = this.data();
    const total = data.reduce((sum, slice) => sum + slice.value, 0) || 1;
    const center = this.centerCoordinate();
    const ringCenterRadius = this.ringCenterRadius();
    const halfThickness = this.thickness() / 2;
    const activeLabel = this.activeLabel();
    const isAllActive = this.isAllActive();

    let accumulatedFraction = 0;
    return data.map((slice) => {
      const startFraction = accumulatedFraction;
      const endFraction = startFraction + slice.value / total;
      accumulatedFraction = endFraction;

      const isActive = slice.label === activeLabel || isAllActive;
      const radiusBoost = isActive ? this.activeStrokeBoost / 2 : 0;
      const path = buildDonutSectorPath({
        centerX: center,
        centerY: center,
        innerRadius: Math.max(0, ringCenterRadius - halfThickness - radiusBoost),
        outerRadius: ringCenterRadius + halfThickness + radiusBoost,
        startFraction,
        endFraction,
      });

      return { slice, path, cssPath: `path('${path}')` };
    });
  });
}
