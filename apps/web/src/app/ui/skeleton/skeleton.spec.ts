import { TestBed } from '@angular/core/testing';
import { Skeleton } from './skeleton';

describe('Skeleton', () => {
  it('draws one bar per line and hides itself from screen readers', async () => {
    await TestBed.configureTestingModule({ imports: [Skeleton] }).compileComponents();
    const fixture = TestBed.createComponent(Skeleton);
    fixture.componentRef.setInput('lines', 5);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelectorAll('.skeleton__bar')).toHaveLength(5);
    expect(element.querySelector('.skeleton')?.getAttribute('aria-hidden')).toBe('true');
  });
});
