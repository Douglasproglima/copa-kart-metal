import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SplashTimer } from '../../layout/splash/splash-timer';
import { PodiumCard, PodiumView } from './podium-card';

const view = (champions: boolean): PodiumView => ({
  heading: champions ? 'Campeões do campeonato' : 'Pódio até agora',
  afterStageTitle: champions ? null : 'Etapa 2',
  champions,
  steps: [{ position: 1, names: ['Ana'], total: 42, tied: false }],
});

describe('PodiumCard', () => {
  const openingElapsed = signal(true);

  async function render(podium: PodiumView) {
    await TestBed.configureTestingModule({
      imports: [PodiumCard],
      providers: [{ provide: SplashTimer, useValue: { minimumElapsed: openingElapsed.asReadonly() } }],
    }).compileComponents();
    const fixture = TestBed.createComponent(PodiumCard);
    fixture.componentRef.setInput('podium', podium);
    await fixture.whenStable();
    return { fixture, root: fixture.nativeElement as HTMLElement };
  }

  beforeEach(() => {
    openingElapsed.set(true);
  });

  it('plays the steps once the opening is over', async () => {
    const { root } = await render(view(false));
    expect(root.querySelector('.podium')?.classList.contains('podium--playing')).toBe(true);
  });

  it('holds the steps while the opening is still on the screen, and plays them when it goes', async () => {
    openingElapsed.set(false);
    const { fixture, root } = await render(view(false));
    expect(root.querySelector('.podium')?.classList.contains('podium--playing')).toBe(false);
    openingElapsed.set(true);
    await fixture.whenStable();
    expect(root.querySelector('.podium')?.classList.contains('podium--playing')).toBe(true);
  });

  it('fires the fireworks only on "Campeões do campeonato"', async () => {
    const champions = await render(view(true));
    expect(champions.root.querySelector('ckm-fireworks')).not.toBeNull();
    TestBed.resetTestingModule();
    const underway = await render(view(false));
    expect(underway.root.querySelector('ckm-fireworks')).toBeNull();
  });

  it('holds the fireworks while the opening is still on the screen', async () => {
    openingElapsed.set(false);
    const { fixture, root } = await render(view(true));
    expect(root.querySelector('ckm-fireworks')).toBeNull();
    openingElapsed.set(true);
    await fixture.whenStable();
    expect(root.querySelector('ckm-fireworks')).not.toBeNull();
  });
});
