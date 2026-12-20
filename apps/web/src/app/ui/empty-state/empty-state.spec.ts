import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EmptyState } from './empty-state';

describe('EmptyState', () => {
  let fixture: ComponentFixture<EmptyState>;
  const element = () => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [EmptyState] }).compileComponents();
    fixture = TestBed.createComponent(EmptyState);
    fixture.componentRef.setInput('heading', 'Sem campeonato por aqui');
    fixture.componentRef.setInput('text', 'Assim que o admin lançar, ele aparece.');
    await fixture.whenStable();
  });

  it('shows the coat of arms with the heading and the text', () => {
    expect(element().querySelector('img')?.getAttribute('alt')).toContain('Brasão');
    expect(element().querySelector('h2')?.textContent).toContain('Sem campeonato por aqui');
    expect(element().textContent).toContain('Assim que o admin lançar');
  });

  it('has no button, because the empty state offers no action', () => {
    expect(element().querySelector('button')).toBeNull();
  });
});
