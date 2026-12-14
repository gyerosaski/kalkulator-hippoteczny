import {
  Component,
  ChangeDetectionStrategy,
  input,
  output,
  signal,
  computed,
  effect,
  forwardRef,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

import { parsePolishNumber } from '../../../helpers/polish-number.helper';

@Component({
  selector: 'ui-number-input',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NumberInputComponent),
      multi: true,
    },
  ],
  templateUrl: './number-input.component.html',
})
export class NumberInputComponent implements ControlValueAccessor {
  /** Optional: use without formControlName by binding [value] directly. */
  readonly value = input<number | null>(null);
  inputId = input<string>('');
  /** Etykieta dostępności, gdy pole nie ma widocznej etykiety (`ui-field`). */
  ariaLabel = input<string>('');
  suffix = input<string>('');
  hint = input<string>('');
  decimals = input<number>(2);
  /** Krok zmiany wartości strzałkami ↑/↓ (z Shift — dziesięciokrotny); bez kroku strzałki nie zmieniają wartości. */
  step = input<number | null>(null);
  /** Dolna granica zmiany strzałkami (wpisana wartość jest oceniana przez walidację formularza). */
  min = input<number | null>(null);
  /** Górna granica zmiany strzałkami. */
  max = input<number | null>(null);
  valueChange = output<number>();

  focused = signal(false);
  disabled = signal(false);
  /** Wpisany tekst nie jest liczbą — wartość pozostaje ostatnią poprawną, pole jest oznaczone błędem. */
  readonly invalidText = signal(false);
  private readonly _value = signal(0);

  readonly display = computed(() => {
    const v = this._value();
    if (this.focused()) return String(v).replace('.', ',');
    if (isNaN(v)) return '—';
    return new Intl.NumberFormat('pl-PL', {
      minimumFractionDigits: this.decimals(),
      maximumFractionDigits: this.decimals(),
    }).format(v);
  });

  constructor() {
    effect(() => {
      const v = this.value();
      if (v !== null) this._value.set(v);
    });
  }

  private _onChange?: (value: number) => void;
  private _onTouched?: () => void;

  writeValue(value: number): void {
    this._value.set(value ?? 0);
  }

  registerOnChange(fn: (value: number) => void): void {
    this._onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this._onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  onFocus(): void {
    this.focused.set(true);
  }

  /** Puste pole lub tekst niebędący liczbą — po opuszczeniu pola wraca ostatnia poprawna wartość. */
  onBlur(inputElement: HTMLInputElement): void {
    this.invalidText.set(false);
    this.focused.set(false);
    // wpis bezpośrednio do DOM: gdy sformatowany tekst jest identyczny jak przed edycją, powiązanie
    // [value] nie odświeżyłoby pola wyczyszczonego lub z niepoprawnym tekstem
    inputElement.value = this.display();
    this._onTouched?.();
  }

  onInput(raw: string): void {
    // puste pole w trakcie edycji nie zeruje wartości (np. przy wpisywaniu nowej kwoty)
    if (!raw.trim()) {
      this.invalidText.set(false);
      return;
    }
    const parsed = parsePolishNumber(raw);
    this.invalidText.set(parsed === null);
    if (parsed !== null) this.commit(parsed);
  }

  onKeydown(event: KeyboardEvent): void {
    const step = this.step();
    if (step === null || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;
    event.preventDefault();
    const direction = event.key === 'ArrowUp' ? 1 : -1;
    const multiplier = event.shiftKey ? 10 : 1;
    const rounding = Math.pow(10, this.decimals());
    let next = Math.round((this._value() + direction * step * multiplier) * rounding) / rounding;
    const min = this.min();
    const max = this.max();
    if (min !== null) next = Math.max(min, next);
    if (max !== null) next = Math.min(max, next);
    this.invalidText.set(false);
    this.commit(next);
  }

  private commit(value: number): void {
    this._value.set(value);
    this._onChange?.(value);
    this.valueChange.emit(value);
  }
}
