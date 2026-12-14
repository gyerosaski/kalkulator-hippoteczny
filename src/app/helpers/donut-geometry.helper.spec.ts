import { DonutSectorPathParameters } from '../model';
import { buildDonutSectorPath } from './donut-geometry.helper';

const baseParameters: DonutSectorPathParameters = {
  centerX: 100,
  centerY: 100,
  innerRadius: 70,
  outerRadius: 90,
  startFraction: 0,
  endFraction: 0.25,
};

function parsePathCommands(path: string): { command: string; values: number[] }[] {
  const commands: { command: string; values: number[] }[] = [];
  for (const token of path.split(' ')) {
    if (/^[A-Za-z]$/.test(token)) {
      commands.push({ command: token, values: [] });
    } else {
      commands[commands.length - 1].values.push(Number(token));
    }
  }
  return commands;
}

function expectedPoint(radius: number, fraction: number): { x: number; y: number } {
  const angle = fraction * Math.PI * 2;
  return {
    x: baseParameters.centerX + radius * Math.sin(angle),
    y: baseParameters.centerY - radius * Math.cos(angle),
  };
}

function crossProduct(
  origin: { x: number; y: number },
  first: { x: number; y: number },
  second: { x: number; y: number },
): number {
  return (
    (first.x - origin.x) * (second.y - origin.y) - (first.y - origin.y) * (second.x - origin.x)
  );
}

describe('buildDonutSectorPath', () => {
  it('zaczyna się na godzinie 12 i ma stałą strukturę komend M A A L A A Z', () => {
    const path = buildDonutSectorPath(baseParameters);
    const commands = parsePathCommands(path);

    expect(commands.map((entry) => entry.command)).toEqual(['M', 'A', 'A', 'L', 'A', 'A', 'Z']);
    expect(commands[0].values[0]).toBeCloseTo(100, 3);
    expect(commands[0].values[1]).toBeCloseTo(10, 3);
  });

  it('tworzy proste krawędzie boczne wzdłuż promieni dla dowolnych kątów', () => {
    const startFraction = 0.1;
    const endFraction = 0.35;
    const path = buildDonutSectorPath({
      ...baseParameters,
      startFraction,
      endFraction,
    });
    const commands = parsePathCommands(path);

    const outerStart = { x: commands[0].values[0], y: commands[0].values[1] };
    const outerEnd = { x: commands[2].values[5], y: commands[2].values[6] };
    const innerEnd = { x: commands[3].values[0], y: commands[3].values[1] };
    const innerStart = { x: commands[5].values[5], y: commands[5].values[6] };
    const center = { x: baseParameters.centerX, y: baseParameters.centerY };

    const expectedStartOuter = expectedPoint(baseParameters.outerRadius, startFraction);
    const expectedStartInner = expectedPoint(baseParameters.innerRadius, startFraction);
    const expectedEndOuter = expectedPoint(baseParameters.outerRadius, endFraction);
    const expectedEndInner = expectedPoint(baseParameters.innerRadius, endFraction);

    expect(outerStart.x).toBeCloseTo(expectedStartOuter.x, 3);
    expect(outerStart.y).toBeCloseTo(expectedStartOuter.y, 3);
    expect(innerStart.x).toBeCloseTo(expectedStartInner.x, 3);
    expect(innerStart.y).toBeCloseTo(expectedStartInner.y, 3);
    expect(outerEnd.x).toBeCloseTo(expectedEndOuter.x, 3);
    expect(outerEnd.y).toBeCloseTo(expectedEndOuter.y, 3);
    expect(innerEnd.x).toBeCloseTo(expectedEndInner.x, 3);
    expect(innerEnd.y).toBeCloseTo(expectedEndInner.y, 3);

    // Krawędź wycinka (outerStart—innerStart oraz outerEnd—innerEnd) leży na promieniu wychodzącym ze środka.
    const radiusProduct = baseParameters.outerRadius * baseParameters.innerRadius;
    expect(crossProduct(center, outerStart, innerStart) / radiusProduct).toBeCloseTo(0, 4);
    expect(crossProduct(center, outerEnd, innerEnd) / radiusProduct).toBeCloseTo(0, 4);
  });

  it('każdy łuk dzieli na dwa półłuki z large-arc-flag = 0', () => {
    const path = buildDonutSectorPath({
      ...baseParameters,
      endFraction: 0.9,
    });
    const commands = parsePathCommands(path);

    const outerArcMiddle = commands[1].values;
    const outerArcEnd = commands[2].values;
    const innerArcMiddle = commands[4].values;
    const innerArcEnd = commands[5].values;

    expect(outerArcMiddle[3]).toBe(0);
    expect(outerArcMiddle[4]).toBe(1);
    expect(outerArcEnd[3]).toBe(0);
    expect(outerArcEnd[4]).toBe(1);
    expect(innerArcMiddle[3]).toBe(0);
    expect(innerArcMiddle[4]).toBe(0);
    expect(innerArcEnd[3]).toBe(0);
    expect(innerArcEnd[4]).toBe(0);

    const expectedOuterMiddle = expectedPoint(baseParameters.outerRadius, 0.45);
    expect(outerArcMiddle[5]).toBeCloseTo(expectedOuterMiddle.x, 2);
    expect(outerArcMiddle[6]).toBeCloseTo(expectedOuterMiddle.y, 2);

    const expectedOuterEnd = expectedPoint(baseParameters.outerRadius, 0.9);
    expect(outerArcEnd[5]).toBeCloseTo(expectedOuterEnd.x, 2);
    expect(outerArcEnd[6]).toBeCloseTo(expectedOuterEnd.y, 2);
  });

  it('dla pełnego okręgu zamyka pierścień z krawędziami w tym samym promieniu', () => {
    const path = buildDonutSectorPath({
      ...baseParameters,
      startFraction: 0,
      endFraction: 1,
    });
    const commands = parsePathCommands(path);

    expect(commands.map((entry) => entry.command)).toEqual(['M', 'A', 'A', 'L', 'A', 'A', 'Z']);

    const outerStart = { x: commands[0].values[0], y: commands[0].values[1] };
    const outerEnd = { x: commands[2].values[5], y: commands[2].values[6] };
    const innerEnd = { x: commands[3].values[0], y: commands[3].values[1] };
    const innerStart = { x: commands[5].values[5], y: commands[5].values[6] };

    expect(outerEnd.x).toBeCloseTo(outerStart.x, 3);
    expect(outerEnd.y).toBeCloseTo(outerStart.y, 3);
    expect(innerStart.x).toBeCloseTo(100, 3);
    expect(innerStart.y).toBeCloseTo(30, 3);
    expect(innerEnd.x).toBeCloseTo(100, 3);
    expect(innerEnd.y).toBeCloseTo(30, 3);
  });

  it('dla zerowego lub ujemnego zakresu zwraca poprawną, pustą geometrycznie ścieżkę', () => {
    const zeroPath = buildDonutSectorPath({ ...baseParameters, endFraction: 0 });
    const negativePath = buildDonutSectorPath({
      ...baseParameters,
      startFraction: 0.3,
      endFraction: 0.2,
    });

    expect(parsePathCommands(zeroPath).map((entry) => entry.command)).toEqual([
      'M',
      'A',
      'A',
      'L',
      'A',
      'A',
      'Z',
    ]);
    expect(parsePathCommands(negativePath).map((entry) => entry.command)).toEqual([
      'M',
      'A',
      'A',
      'L',
      'A',
      'A',
      'Z',
    ]);

    const zeroCommands = parsePathCommands(zeroPath);
    expect(zeroCommands[2].values[5]).toBeCloseTo(zeroCommands[0].values[0], 3);
    expect(zeroCommands[2].values[6]).toBeCloseTo(zeroCommands[0].values[1], 3);
    expect(zeroCommands[3].values[0]).toBeCloseTo(zeroCommands[5].values[5], 3);
    expect(zeroCommands[3].values[1]).toBeCloseTo(zeroCommands[5].values[6], 3);
  });

  it('ogranicza zakres wycinka do jednego pełnego okręgu', () => {
    const path = buildDonutSectorPath({
      ...baseParameters,
      startFraction: 0.25,
      endFraction: 1.5,
    });
    const commands = parsePathCommands(path);

    const outerStart = { x: commands[0].values[0], y: commands[0].values[1] };
    const outerEnd = { x: commands[2].values[5], y: commands[2].values[6] };

    expect(outerStart.x).toBeCloseTo(190, 3);
    expect(outerStart.y).toBeCloseTo(100, 3);
    expect(outerEnd.x).toBeCloseTo(outerStart.x, 3);
    expect(outerEnd.y).toBeCloseTo(outerStart.y, 3);
  });
});
