import { DonutSectorPathParameters } from '../model';

const FULL_CIRCLE_FRACTION = 1;
const COORDINATE_DECIMALS = 3;

function clampFraction(value: number): number {
  return Math.min(FULL_CIRCLE_FRACTION, Math.max(0, value));
}

function pointOnCircle(centerX: number, centerY: number, radius: number, fraction: number) {
  const angle = fraction * Math.PI * 2;
  return {
    x: centerX + radius * Math.sin(angle),
    y: centerY - radius * Math.cos(angle),
  };
}

function formatCoordinate(value: number): string {
  const rounded = Number(value.toFixed(COORDINATE_DECIMALS));
  return Object.is(rounded, -0) ? '0' : String(rounded);
}

function formatPoint(point: { x: number; y: number }): string {
  return `${formatCoordinate(point.x)} ${formatCoordinate(point.y)}`;
}

/**
 * Buduje zamkniętą ścieżkę SVG wycinka pierścienia (sektora pierścienia).
 * Krawędzie boczne wycinka to odcinki promieni — łączą zewnętrzny i wewnętrzny łuk
 * pod tym samym kątem. Każdy łuk jest dzielony na dwa półłuki (maks. 180°), dzięki czemu
 * struktura komend ścieżki jest zawsze identyczna i możliwa jest płynna animacja CSS `d`.
 */
export function buildDonutSectorPath(parameters: DonutSectorPathParameters): string {
  const sweepFraction = clampFraction(parameters.endFraction - parameters.startFraction);
  const effectiveEndFraction = parameters.startFraction + sweepFraction;
  const middleFraction = parameters.startFraction + sweepFraction / 2;

  const outerStart = pointOnCircle(
    parameters.centerX,
    parameters.centerY,
    parameters.outerRadius,
    parameters.startFraction,
  );
  const outerMiddle = pointOnCircle(
    parameters.centerX,
    parameters.centerY,
    parameters.outerRadius,
    middleFraction,
  );
  const outerEnd = pointOnCircle(
    parameters.centerX,
    parameters.centerY,
    parameters.outerRadius,
    effectiveEndFraction,
  );
  const innerEnd = pointOnCircle(
    parameters.centerX,
    parameters.centerY,
    parameters.innerRadius,
    effectiveEndFraction,
  );
  const innerMiddle = pointOnCircle(
    parameters.centerX,
    parameters.centerY,
    parameters.innerRadius,
    middleFraction,
  );
  const innerStart = pointOnCircle(
    parameters.centerX,
    parameters.centerY,
    parameters.innerRadius,
    parameters.startFraction,
  );

  const outerRadius = formatCoordinate(parameters.outerRadius);
  const innerRadius = formatCoordinate(parameters.innerRadius);

  return [
    `M ${formatPoint(outerStart)}`,
    `A ${outerRadius} ${outerRadius} 0 0 1 ${formatPoint(outerMiddle)}`,
    `A ${outerRadius} ${outerRadius} 0 0 1 ${formatPoint(outerEnd)}`,
    `L ${formatPoint(innerEnd)}`,
    `A ${innerRadius} ${innerRadius} 0 0 0 ${formatPoint(innerMiddle)}`,
    `A ${innerRadius} ${innerRadius} 0 0 0 ${formatPoint(innerStart)}`,
    'Z',
  ].join(' ');
}
