import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppHeader } from './app-header';

describe('AppHeader', () => {
  let fixture: ComponentFixture<AppHeader>;
  const element = () => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [AppHeader] }).compileComponents();
    fixture = TestBed.createComponent(AppHeader);
    await fixture.whenStable();
  });

  it('shows the wordmark with METAL highlighted', () => {
    expect(element().querySelector('.wordmark__text')?.textContent).toContain('Copa Kart');
    expect(element().querySelector('.wordmark__highlight')?.textContent).toBe('Metal');
  });

  it('shows no context when there is none', () => {
    expect(element().querySelector('.header__context')).toBeNull();
  });

  it('shows the context on the right', async () => {
    fixture.componentRef.setInput('context', 'Depois da Etapa 3');
    await fixture.whenStable();
    expect(element().querySelector('.header__context')?.textContent).toContain('Depois da Etapa 3');
  });
});
