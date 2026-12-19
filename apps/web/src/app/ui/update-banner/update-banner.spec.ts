import { TestBed } from '@angular/core/testing';
import { UpdateBanner } from './update-banner';

describe('UpdateBanner', () => {
  it('announces the new version and emits refresh when the pilot taps "Atualizar"', async () => {
    await TestBed.configureTestingModule({ imports: [UpdateBanner] }).compileComponents();
    const fixture = TestBed.createComponent(UpdateBanner);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    let refreshes = 0;
    fixture.componentInstance.refresh.subscribe(() => refreshes++);
    expect(element.querySelector('[role="status"]')?.textContent).toContain('Nova versão disponível');
    expect(element.querySelector('button')?.textContent).toContain('Atualizar');
    element.querySelector('button')?.click();
    expect(refreshes).toBe(1);
  });
});
