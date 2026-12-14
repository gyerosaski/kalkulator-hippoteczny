import { parsePolishNumber } from './polish-number.helper';

describe('parsePolishNumber', () => {
  it('przecinek jest separatorem dziesiętnym', () => {
    expect(parsePolishNumber('1234,56')).toBe(1234.56);
  });

  it('kropki i spacje są separatorami tysięcy przy przecinku dziesiętnym', () => {
    expect(parsePolishNumber('1.234,56')).toBe(1234.56);
    expect(parsePolishNumber('1 234 567,5')).toBe(1234567.5);
  });

  it('akceptuje wartość sformatowaną przez Intl pl-PL (spacja niełamliwa)', () => {
    const formatted = new Intl.NumberFormat('pl-PL', { minimumFractionDigits: 2 }).format(400000);
    expect(parsePolishNumber(formatted)).toBe(400000);
  });

  it('pojedyncza kropka bez przecinka jest separatorem dziesiętnym', () => {
    expect(parsePolishNumber('7.85')).toBe(7.85);
  });

  it('wiele kropek bez przecinka to separatory tysięcy', () => {
    expect(parsePolishNumber('1.234.567')).toBe(1234567);
  });

  it('pomija dopiski zł i %', () => {
    expect(parsePolishNumber('2 500 zł')).toBe(2500);
    expect(parsePolishNumber('5,85 %')).toBe(5.85);
  });

  it('akceptuje liczby ujemne i niepełne ułamki w trakcie pisania', () => {
    expect(parsePolishNumber('-5')).toBe(-5);
    expect(parsePolishNumber('12,')).toBe(12);
    expect(parsePolishNumber(',5')).toBe(0.5);
  });

  it('zwraca null dla pustego tekstu i tekstu, który nie jest liczbą', () => {
    expect(parsePolishNumber('')).toBeNull();
    expect(parsePolishNumber('   ')).toBeNull();
    expect(parsePolishNumber('abc')).toBeNull();
    expect(parsePolishNumber('1,2,3')).toBeNull();
    expect(parsePolishNumber('12a')).toBeNull();
  });
});
