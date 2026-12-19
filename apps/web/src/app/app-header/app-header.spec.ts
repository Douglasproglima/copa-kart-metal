import { TestBed } from '@angular/core/testing';
import { AppHeader } from './app-header';

describe('AppHeader', () => {
  it('shows the wordmark with METAL highlighted', async () => {
    await TestBed.configureTestingModule({ imports: [AppHeader] }).compileComponents();
    const fixture = TestBed.createComponent(AppHeader);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.wordmark__text')?.textContent).toContain('Copa Kart');
    expect(element.querySelector('.wordmark__highlight')?.textContent).toBe('Metal');
  });
});
