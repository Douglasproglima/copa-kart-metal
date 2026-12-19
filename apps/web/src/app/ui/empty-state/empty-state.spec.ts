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

  it('has no button without an action label', () => {
    expect(element().querySelector('button')).toBeNull();
  });

  it('emits the action when the button is pressed', async () => {
    fixture.componentRef.setInput('actionLabel', 'Ver regras');
    await fixture.whenStable();
    let emitted = 0;
    fixture.componentInstance.action.subscribe(() => emitted++);
    element().querySelector('button')?.click();
    expect(emitted).toBe(1);
  });
});
