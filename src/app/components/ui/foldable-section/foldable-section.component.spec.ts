import { TestBed } from '@angular/core/testing';

import { FoldableSectionComponent } from './foldable-section.component';

describe('FoldableSectionComponent — dostępność', () => {
  async function createComponent() {
    await TestBed.configureTestingModule({
      imports: [FoldableSectionComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(FoldableSectionComponent);
    fixture.componentRef.setInput('title', 'Dane podstawowe');
    fixture.detectChanges();
    return fixture;
  }

  it('nagłówek sekcji ma aria-expanded i aria-controls wskazujące treść', async () => {
    const fixture = await createComponent();
    const element = fixture.nativeElement as HTMLElement;
    const head = element.querySelector<HTMLButtonElement>('.sec-head');
    const body = element.querySelector<HTMLElement>('.sec-body');

    expect(head?.getAttribute('aria-expanded')).toBe('true');
    expect(head?.getAttribute('aria-controls')).toBe(body?.id);
    expect(body?.hasAttribute('inert')).toBe(false);
  });

  it('zwinięta treść nie przyjmuje fokusu (inert), a nagłówek raportuje zwinięcie', async () => {
    const fixture = await createComponent();
    const element = fixture.nativeElement as HTMLElement;
    const head = element.querySelector<HTMLButtonElement>('.sec-head')!;

    head.click();
    fixture.detectChanges();

    const body = element.querySelector<HTMLElement>('.sec-body');
    expect(head.getAttribute('aria-expanded')).toBe('false');
    expect(body?.hasAttribute('inert')).toBe(true);
  });

  it('przełącznik sekcji ma ukryty wizualnie checkbox z nazwą sekcji', async () => {
    const fixture = await createComponent();
    fixture.componentRef.setInput('toggleable', true);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const checkbox = element.querySelector<HTMLInputElement>('input[type="checkbox"]');

    expect(checkbox?.getAttribute('aria-label')).toBe('Dane podstawowe');
  });
});
