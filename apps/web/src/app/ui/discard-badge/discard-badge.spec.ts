import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describeDiscardRule } from '@copa-kart-metal/shared';
import { DiscardBadge } from './discard-badge';

describe('DiscardBadge', () => {
  async function open(): Promise<HTMLElement> {
    await TestBed.configureTestingModule({
      imports: [DiscardBadge],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(DiscardBadge);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('says that the discard is active', async () => {
    expect((await open()).textContent).toContain('Descarte ativo');
  });

  it('explains the discard in simple words, with the numbers of the rule', async () => {
    const root = await open();
    expect(root.querySelector('.explanation')?.textContent.trim()).toBe(describeDiscardRule());
  });

  it('links to the Descarte section of the Regras screen', async () => {
    const link = (await open()).querySelector('a');
    expect(link?.textContent.trim()).toBe('Como o descarte funciona');
    expect(link?.getAttribute('href')).toBe('/regras#discard-title');
  });
});
