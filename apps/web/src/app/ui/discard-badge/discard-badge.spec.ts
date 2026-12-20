import { TestBed } from '@angular/core/testing';
import { DiscardBadge } from './discard-badge';

describe('DiscardBadge', () => {
  it('says that the discard is active', async () => {
    await TestBed.configureTestingModule({ imports: [DiscardBadge] }).compileComponents();
    const fixture = TestBed.createComponent(DiscardBadge);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Descarte ativo');
  });
});
