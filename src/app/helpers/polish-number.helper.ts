const NUMBER_PATTERN = /^-?(\d+\.?\d*|\.\d+)$/;

/**
 * Parsuje liczbę wpisaną lub wklejoną w polskim formacie:
 * - spacje (także niełamliwe, jak w formacie `pl-PL`) i kropki są separatorami tysięcy,
 * - przecinek jest separatorem dziesiętnym,
 * - pojedyncza kropka bez przecinka jest separatorem dziesiętnym (klawiatura numeryczna),
 * - dopiski `zł` i `%` są pomijane.
 *
 * @returns liczba albo `null`, gdy tekst nie jest liczbą (także pusty tekst).
 */
export function parsePolishNumber(text: string): number | null {
  const compact = text.replace(/\s/g, '').replace(/zł|%/gi, '');
  if (!compact) return null;

  let normalized: string;
  if (compact.includes(',')) {
    if (compact.indexOf(',') !== compact.lastIndexOf(',')) return null;
    normalized = compact.replace(/\./g, '').replace(',', '.');
  } else if (compact.indexOf('.') !== compact.lastIndexOf('.')) {
    normalized = compact.replace(/\./g, '');
  } else {
    normalized = compact;
  }

  return NUMBER_PATTERN.test(normalized) ? Number(normalized) : null;
}
