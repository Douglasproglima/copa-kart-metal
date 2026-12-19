import { TestBed } from '@angular/core/testing';
import { WeightBadge } from './weight-badge';

describe('WeightBadge', () => {
  async function render(weightTenths: number, isFinal = false): Promise<HTMLElement> {
    await TestBed.configureTestingModule({ imports: [WeightBadge] }).compileComponents();
    const fixture = TestBed.createComponent(WeightBadge);
    fixture.componentRef.setInput('weightTenths', weightTenths);
    fixture.componentRef.setInput('isFinal', isFinal);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it.each([
    [12, 'Peso 1,2x'],
    [10, 'Peso 1,0x'],
    [50, 'Peso 5,0x'],
    [1, 'Peso 0,1x'],
  ])('writes %s tenths as "%s", with a comma', async (tenths, text) => {
    expect((await render(tenths)).textContent).toContain(text);
  });

  it('can stack "Peso" over the value, for a narrow table header, keeping the same text', async () => {
    await TestBed.configureTestingModule({ imports: [WeightBadge] }).compileComponents();
    const fixture = TestBed.createComponent(WeightBadge);
    fixture.componentRef.setInput('weightTenths', 12);
    fixture.componentRef.setInput('stacked', true);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.badge--stacked')).not.toBeNull();
    expect(element.textContent.replace(/\s+/g, ' ').trim()).toBe('Peso 1,2x');
  });

  it('highlights the final', async () => {
    expect((await render(20, true)).querySelector('.badge--final')).not.toBeNull();
  });

  it('does not highlight a regular stage', async () => {
    expect((await render(20)).querySelector('.badge--final')).toBeNull();
  });
});
