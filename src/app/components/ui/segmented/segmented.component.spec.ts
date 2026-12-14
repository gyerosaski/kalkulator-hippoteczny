import { TestBed } from '@angular/core/testing';

import { SegmentedComponent } from './segmented.component';

describe('SegmentedComponent — dostępność', () => {
  async function createComponent() {
    await TestBed.configureTestingModule({ imports: [SegmentedComponent] }).compileComponents();
    const fixture = TestBed.createComponent(SegmentedComponent);
    fixture.componentRef.setInput('options', ['A', 'B']);
    fixture.componentRef.setInput('labels', ['Opcja A', 'Opcja B']);
    fixture.componentRef.setInput('ariaLabel', 'Wybór opcji');
    fixture.detectChanges();
    return fixture;
  }

  it('renderuje radiogroup z roving tabindex i stanem aria-checked', async () => {
    const fixture = await createComponent();
    const element = fixture.nativeElement as HTMLElement;
    const group = element.querySelector<HTMLElement>('[role="radiogroup"]');
    const buttons = [...element.querySelectorAll<HTMLButtonElement>('[role="radio"]')];

    expect(group?.getAttribute('aria-label')).toBe('Wybór opcji');
    expect(buttons[0]?.getAttribute('tabindex')).toBe('0');
    expect(buttons[1]?.getAttribute('tabindex')).toBe('-1');

    buttons[1]?.click();
    fixture.detectChanges();

    expect(buttons[1]?.getAttribute('aria-checked')).toBe('true');
    expect(buttons[0]?.getAttribute('aria-checked')).toBe('false');
    expect(buttons[1]?.getAttribute('tabindex')).toBe('0');
  });

  it('nawigacja strzałkami zmienia wybraną opcję i przenosi fokus', async () => {
    const fixture = await createComponent();
    const element = fixture.nativeElement as HTMLElement;
    const buttons = [...element.querySelectorAll<HTMLButtonElement>('[role="radio"]')];

    buttons[0]?.focus();
    buttons[0]?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();

    expect(buttons[1]?.getAttribute('aria-checked')).toBe('true');
    expect(document.activeElement).toBe(buttons[1]);
  });
});
