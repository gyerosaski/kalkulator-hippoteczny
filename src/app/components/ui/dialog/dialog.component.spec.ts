import { TestBed } from '@angular/core/testing';

import { DialogComponent } from './dialog.component';

describe('DialogComponent — dostępność', () => {
  it('wiąże dialog z tytułem przez aria-labelledby', async () => {
    await TestBed.configureTestingModule({ imports: [DialogComponent] }).compileComponents();
    const fixture = TestBed.createComponent(DialogComponent);
    fixture.componentRef.setInput('title', 'Tytuł okna');
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const dialog = element.querySelector<HTMLDialogElement>('dialog');
    const labelledById = dialog?.getAttribute('aria-labelledby');
    const titleElement = labelledById
      ? element.querySelector<HTMLElement>(`#${labelledById}`)
      : null;

    expect(titleElement?.textContent?.trim()).toBe('Tytuł okna');
  });
});
