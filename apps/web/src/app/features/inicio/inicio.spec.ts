import { signal } from '@angular/core';
import { pickFeaturedStage } from '@copa-kart-metal/shared';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ChampionshipStore } from '../../state/championship-store';
import { Inicio } from './inicio';

interface StoreStage {
  readonly id: number;
  readonly stageNumber: number;
  readonly title: string;
  readonly location: string | null;
  readonly startsAt: Date | null;
  readonly status: 'upcoming' | 'finished' | 'cancelled';
  readonly weightTenths: number;
  readonly isFinal: boolean;
}

const NEXT: StoreStage = {
  id: 5,
  stageNumber: 5,
  title: 'Etapa 5',
  location: 'Kartódromo Exemplo',
  startsAt: new Date('2099-03-13T21:00:00Z'),
  status: 'upcoming',
  weightTenths: 15,
  isFinal: false,
};
const FINISHED: StoreStage = { ...NEXT, id: 1, stageNumber: 1, title: 'Etapa 1', startsAt: null, status: 'finished' };

interface PodiumRow {
  readonly driverId: string;
  readonly name: string;
  readonly position: number;
  readonly total: number;
}

const row = (position: number, name: string, total: number): PodiumRow => ({
  driverId: name,
  name,
  position,
  total,
});

type StoreState =
  | { status: 'loading' }
  | { status: 'error'; error: 'network' | 'paused' | 'server' }
  | { status: 'ready'; snapshot: StoreSnapshot; updatedAt: Date };

interface StoreSnapshot {
  readonly championship: object | null;
  readonly stages: readonly StoreStage[];
  readonly drivers: readonly { id: number; name: string }[];
  readonly entries: readonly { stageId: number; driverId: number; confirmed: boolean; updatedAt: Date }[];
}

function ready(
  stages: readonly StoreStage[],
  championship: object | null = { id: 2 },
  lists: Pick<StoreSnapshot, 'drivers' | 'entries'> = { drivers: [], entries: [] },
): StoreState {
  return { status: 'ready', snapshot: { championship, stages, ...lists }, updatedAt: new Date() };
}

describe('Inicio', () => {
  let fixture: ComponentFixture<Inicio>;
  const load = vi.fn();
  const ensureLoaded = vi.fn();

  async function open(
    state: StoreState,
    next: StoreStage | null,
    options: { discardActive?: boolean; rows?: readonly PodiumRow[] } = {},
  ): Promise<HTMLElement> {
    const stages = state.status === 'ready' ? state.snapshot.stages : [];
    const finished = stages.filter((stage) => stage.status === 'finished');
    const store = {
      state: signal(state),
      nextStage: signal(next),
      featuredStage: signal(pickFeaturedStage(stages)),
      lastFinishedStage: signal(finished.sort((first, second) => second.stageNumber - first.stageNumber).at(0) ?? null),
      standings: signal({ rows: options.rows ?? [], discardActive: options.discardActive ?? false }),
      load,
      ensureLoaded,
    };
    await TestBed.configureTestingModule({
      imports: [Inicio],
      providers: [provideRouter([]), { provide: ChampionshipStore, useValue: store }],
    }).compileComponents();
    fixture = TestBed.createComponent(Inicio);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  afterEach(() => {
    load.mockClear();
    ensureLoaded.mockClear();
  });

  it('asks the store to load the data once, when it opens', async () => {
    await open({ status: 'loading' }, null);
    expect(ensureLoaded).toHaveBeenCalledTimes(1);
  });

  it('always has a title, the name of the app while there is no championship to name', async () => {
    const root = await open({ status: 'loading' }, null);
    expect(root.querySelector('h1')?.textContent).toBe('Copa Kart Metal');
    expect(root.querySelector('ckm-skeleton')).not.toBeNull();
  });

  it('uses the name of the current championship, as registered in the database, as the title', async () => {
    const root = await open(ready([NEXT], { id: 2, name: 'Copa Exemplo 2027' }), NEXT);
    expect(root.querySelector('h1')?.textContent).toBe('Copa Exemplo 2027');
  });

  it('keeps the name of the app as the title when there is no current championship', async () => {
    const root = await open(ready([], null), null);
    expect(root.querySelector('h1')?.textContent).toBe('Copa Kart Metal');
  });

  it('keeps the text under the title', async () => {
    const root = await open(ready([NEXT], { id: 2, name: 'Copa Exemplo 2027' }), NEXT);
    expect(root.querySelector('.intro__text')?.textContent).toContain(
      'Aqui você vê as corridas do campeonato, quem ganhou cada uma e quem está na frente.',
    );
  });

  it('shows the error state, and loads again when the driver touches retry', async () => {
    const root = await open({ status: 'error', error: 'network' }, null);
    root.querySelector<HTMLButtonElement>('ckm-error-state button')?.click();
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('tells the driver the server is asleep when the project is paused', async () => {
    const root = await open({ status: 'error', error: 'paused' }, null);
    expect(root.querySelector('ckm-error-state')?.textContent).toContain(
      'Os dados do campeonato estão fora do ar agora',
    );
  });

  it.each([
    ['network', 'Sem internet.'],
    ['server', 'O sistema do campeonato não respondeu.'],
  ] as const)('tells the reason of the error when it is %s', async (error, heading) => {
    const root = await open({ status: 'error', error }, null);
    expect(root.querySelector('ckm-error-state')?.textContent).toContain(heading);
    expect(root.querySelector('ckm-error-state')?.textContent).not.toContain('dormindo');
  });

  it('shows the empty state when there is no current championship', async () => {
    const root = await open(ready([], null), null);
    expect(root.querySelector('ckm-empty-state')?.textContent).toContain('Ainda sem campeonato');
  });

  it('shows the empty state when the championship has no stage yet', async () => {
    const root = await open(ready([]), null);
    expect(root.querySelector('ckm-empty-state')?.textContent).toContain('Sem etapas');
  });

  it('shows the next stage with its place, its date in Sao Paulo time, its weight and the countdown', async () => {
    const root = await open(ready([FINISHED, NEXT]), NEXT);
    const card = root.querySelector('.next');
    expect(card?.querySelector('[role="heading"]')?.getAttribute('aria-label')).toBe('Etapa 5');
    expect(card?.textContent).toContain('Próxima corrida');
    expect(card?.textContent).toContain('Kartódromo Exemplo');
    expect(card?.textContent).toContain('13/03 às 18:00');
    expect(card?.querySelector('ckm-weight-badge')?.textContent).toContain('Peso 1,5x');
    expect(card?.querySelector('ckm-countdown [role="timer"]')).not.toBeNull();
  });

  it('puts the next stage in the heading outline, under the title of the screen', async () => {
    const root = await open(ready([NEXT]), NEXT);
    expect(root.querySelector('.next [role="heading"]')?.getAttribute('aria-level')).toBe('2');
  });

  it('highlights the Final', async () => {
    const final = { ...NEXT, title: 'Final', stageNumber: 7, isFinal: true, weightTenths: 20 };
    const root = await open(ready([final]), final);
    expect(root.querySelector('.next .ckm-steel-card--active')).not.toBeNull();
    expect(root.querySelector('.next [role="heading"]')?.getAttribute('aria-label')).toBe('Final, etapa 7');
    expect(root.querySelector('.next .card__number')?.textContent).toBe('7');
    expect(root.querySelector('.badge--final')).not.toBeNull();
  });

  it('highlights the next stage, as the stage card does', async () => {
    const root = await open(ready([NEXT]), NEXT);
    expect(root.querySelector('.next .ckm-steel-card--active')).not.toBeNull();
  });

  it('says "Data a definir", with no countdown and no place, for an upcoming stage without a date', async () => {
    const undated = { ...NEXT, startsAt: null, location: null };
    const root = await open(ready([FINISHED, undated]), null);
    const card = root.querySelector('.next');
    expect(card?.textContent).toContain('Data a definir');
    expect(card?.querySelector('ckm-countdown')).toBeNull();
    expect(card?.textContent).not.toContain('Kartódromo');
  });

  it('shows the upcoming stage without a date as "Em breve", with no glow and no countdown', async () => {
    const undated = { ...NEXT, startsAt: null };
    const root = await open(ready([FINISHED, undated]), null);
    const card = root.querySelector('.next');
    expect(card?.textContent).toContain('Data a definir');
    expect(card?.textContent).toContain('Em breve');
    expect(card?.textContent).not.toContain('Próxima corrida');
    expect(root.querySelector('.ckm-steel-card--active')).toBeNull();
    expect(card?.querySelector('ckm-countdown')).toBeNull();
  });

  it('glows only on the next stage, the one with a date', async () => {
    const root = await open(ready([FINISHED, NEXT]), NEXT);
    expect(root.querySelectorAll('.ckm-steel-card--active')).toHaveLength(1);
  });

  it('says the championship is over when there is no upcoming stage, and leads to the standings', async () => {
    const root = await open(ready([FINISHED]), null);
    expect(root.querySelector('.next h2')?.textContent).toBe('O campeonato terminou');
    expect(root.querySelector('.next ckm-countdown')).toBeNull();
    expect(root.querySelector('a.shortcut')?.getAttribute('href')).toBe('/classificacao');
  });

  it('has a shortcut to the standings', async () => {
    const root = await open(ready([NEXT]), NEXT);
    const link = root.querySelector('a.shortcut');
    expect(link?.textContent).toContain('Ver a classificação');
    expect(link?.getAttribute('href')).toBe('/classificacao');
  });

  it('shows the discard badge only when the discard is active', async () => {
    expect(
      (await open(ready([NEXT]), NEXT, { discardActive: true })).querySelector('ckm-discard-badge'),
    ).not.toBeNull();
  });

  it('shows no discard badge while the discard is not active', async () => {
    expect((await open(ready([NEXT]), NEXT)).querySelector('ckm-discard-badge')).toBeNull();
  });

  describe('the confirmed drivers on the card of the next stage', () => {
    const drivers = [
      { id: 1, name: 'Zeca' },
      { id: 2, name: 'Ana' },
    ];
    const at = new Date('2027-01-16T00:00:00Z');

    it('says how many are confirmed and opens the list with the update time', async () => {
      const entries = [
        { stageId: 5, driverId: 1, confirmed: true, updatedAt: at },
        { stageId: 5, driverId: 2, confirmed: true, updatedAt: at },
      ];
      const root = await open(ready([NEXT], { id: 2 }, { drivers, entries }), NEXT);
      const toggle = root.querySelector<HTMLButtonElement>('button[aria-expanded]');
      expect(toggle?.textContent.replace(/\s+/g, ' ')).toContain('2 pilotos confirmados');
      toggle?.click();
      await fixture.whenStable();
      expect([...root.querySelectorAll('.confirmed__list li')].map((item) => item.textContent)).toEqual([
        'Ana',
        'Zeca',
      ]);
      expect(root.textContent.replace(/\s+/g, ' ')).toContain('A lista pode mudar. Atualizada em 15/01 às 21:00.');
    });

    it('leaves the confirmed line out when the stage has no entries', async () => {
      const root = await open(ready([NEXT], { id: 2 }, { drivers, entries: [] }), NEXT);
      expect(root.querySelector('button[aria-expanded]')).toBeNull();
    });

    it('does not count the driver who was unchecked', async () => {
      const entries = [
        { stageId: 5, driverId: 1, confirmed: true, updatedAt: at },
        { stageId: 5, driverId: 2, confirmed: false, updatedAt: at },
      ];
      const root = await open(ready([NEXT], { id: 2 }, { drivers, entries }), NEXT);
      expect(root.querySelector('button[aria-expanded]')?.textContent.replace(/\s+/g, ' ')).toContain(
        '1 piloto confirmado',
      );
    });
  });

  describe('the podium so far', () => {
    const FINISHED_2: StoreStage = { ...FINISHED, id: 2, stageNumber: 2, title: 'Etapa 2' };
    const rows = [row(1, 'Ana', 58), row(2, 'Beto', 51), row(3, 'Caio', 47), row(4, 'Duda', 40)];
    const podium = (root: HTMLElement) => root.querySelector('.podium');
    const steps = (root: HTMLElement) =>
      [...root.querySelectorAll('.podium__step')].map((step) =>
        [...step.children]
          .map((part) =>
            part.tagName === 'UL' ? [...part.children].map((item) => item.textContent).join(' ') : part.textContent,
          )
          .join(' '),
      );

    it('shows the first three of the standings, in the order 1st, 2nd and 3rd, with points and position', async () => {
      const root = await open(ready([FINISHED, FINISHED_2, NEXT]), NEXT, { rows });
      expect(podium(root)?.querySelector('h2')?.textContent).toBe('Pódio até agora');
      expect(steps(root)).toEqual(['Ana 58 pts 1º', 'Beto 51 pts 2º', 'Caio 47 pts 3º']);
    });

    describe('when the championship is over', () => {
      const final = (status: StoreStage['status']): StoreStage => ({
        ...FINISHED_2,
        id: 3,
        stageNumber: 3,
        title: 'Final',
        isFinal: true,
        status,
      });
      const heading = (root: HTMLElement) => podium(root)?.querySelector('h2')?.textContent;
      const subtitle = (root: HTMLElement) => podium(root)?.querySelector('.podium__after');

      it('while a stage is still ahead, says "Pódio até agora" and after which stage it is', async () => {
        const root = await open(ready([FINISHED, FINISHED_2, final('upcoming')]), null, { rows });
        expect(heading(root)).toBe('Pódio até agora');
        expect(subtitle(root)?.textContent).toBe('Depois da Etapa 2');
      });

      it.each([
        ['with the Final finished', () => [FINISHED, FINISHED_2, final('finished')]],
        ['with the Final cancelled', () => [FINISHED, FINISHED_2, final('cancelled')]],
        ['with no Final in the championship', () => [FINISHED, FINISHED_2]],
      ])('%s, says "Campeões do campeonato" and drops the subtitle, with nothing in its place', async (_, stages) => {
        const root = await open(ready(stages()), null, { rows });
        expect(heading(root)).toBe('Campeões do campeonato');
        expect(subtitle(root)).toBeNull();
        expect(podium(root)?.textContent).not.toContain('Depois da');
      });

      it('says "O campeonato terminou" and "Campeões do campeonato" together, never "até agora"', async () => {
        const root = await open(ready([FINISHED, FINISHED_2, final('cancelled')]), null, { rows });
        expect(root.querySelector('.next h2')?.textContent).toBe('O campeonato terminou');
        expect(root.textContent).not.toContain('até agora');
      });
    });

    it('says after which stage it is, using the last finished one', async () => {
      const root = await open(ready([FINISHED_2, FINISHED, NEXT]), NEXT, { rows });
      expect(podium(root)?.textContent).toContain('Depois da Etapa 2');
    });

    it('does not show before the first stage is finished, even with a standings in hand', async () => {
      const root = await open(ready([NEXT]), NEXT, { rows });
      expect(podium(root)).toBeNull();
    });

    it('does not count a cancelled stage as a finished one', async () => {
      const cancelled: StoreStage = { ...FINISHED, status: 'cancelled' };
      const root = await open(ready([cancelled, NEXT]), NEXT, { rows });
      expect(podium(root)).toBeNull();
    });

    it('does not show when the standings has no driver', async () => {
      const root = await open(ready([FINISHED, NEXT]), NEXT, { rows: [] });
      expect(podium(root)).toBeNull();
    });

    describe('with a tie', () => {
      const stepAt = (root: HTMLElement, position: number) => root.querySelector(`.podium__step--${String(position)}`);
      const namesAt = (root: HTMLElement, position: number) =>
        [...(stepAt(root, position)?.querySelectorAll('.podium__name') ?? [])].map((name) => name.textContent);
      const positionsShown = (root: HTMLElement) =>
        [...root.querySelectorAll('.podium__step')].map((step) => /--(\d)/.exec(step.className)?.[1]);
      const openWith = (tied: PodiumRow[]) => open(ready([FINISHED, NEXT]), NEXT, { rows: tied });

      it('puts the drivers who tie on one step, one name per line, in alphabetical order, with the points once', async () => {
        const root = await openWith([row(1, 'Ana', 58), row(2, 'Caio', 51), row(2, 'Beto', 51), row(4, 'Duda', 40)]);
        expect(namesAt(root, 2)).toEqual(['Beto', 'Caio']);
        expect(stepAt(root, 2)?.querySelectorAll('.podium__points')).toHaveLength(1);
        expect(steps(root)).toEqual(['Ana 58 pts 1º', 'Beto Caio 51 pts empate 2º']);
      });

      it('writes the names of each step as a list, so the screen reader says how many drivers tied', async () => {
        const root = await openWith([row(1, 'Ana', 58), row(2, 'Beto', 51), row(2, 'Caio', 51)]);
        expect(stepAt(root, 1)?.querySelectorAll('ul.podium__names > li.podium__name')).toHaveLength(1);
        expect(stepAt(root, 2)?.querySelectorAll('ul.podium__names > li.podium__name')).toHaveLength(2);
      });

      it('marks only the step with a tie, so only its names get the label', async () => {
        const root = await openWith([row(1, 'Ana', 58), row(2, 'Beto', 51), row(2, 'Caio', 51)]);
        expect(stepAt(root, 2)?.classList.contains('podium__step--tied')).toBe(true);
        expect(stepAt(root, 1)?.classList.contains('podium__step--tied')).toBe(false);
      });

      it('shows the "empate" tag only on a step with two names or more', async () => {
        const root = await openWith([row(1, 'Ana', 58), row(2, 'Beto', 51), row(2, 'Caio', 51)]);
        expect(root.querySelectorAll('.podium__tie')).toHaveLength(1);
        expect(stepAt(root, 1)?.querySelector('.podium__tie')).toBeNull();
        expect(stepAt(root, 2)?.querySelector('.podium__tie')?.textContent).toBe('empate');
      });

      it('leaves the 2nd step out when two drivers tie for 1st (1-1-3)', async () => {
        const root = await openWith([row(1, 'Ana', 58), row(1, 'Beto', 58), row(3, 'Caio', 47)]);
        expect(positionsShown(root)).toEqual(['1', '3']);
      });

      it('leaves the 3rd step out when two drivers tie for 2nd (1-2-2)', async () => {
        const root = await openWith([row(1, 'Ana', 58), row(2, 'Beto', 51), row(2, 'Caio', 51)]);
        expect(positionsShown(root)).toEqual(['1', '2']);
      });

      it('shows only the 1st step when everybody ties for 1st (1-1-1), with all the names', async () => {
        const root = await openWith([row(1, 'Caio', 58), row(1, 'Ana', 58), row(1, 'Beto', 58)]);
        expect(positionsShown(root)).toEqual(['1']);
        expect(namesAt(root, 1)).toEqual(['Ana', 'Beto', 'Caio']);
      });

      it('keeps everybody who tied for 3rd and nobody from the 4th down (1-2-3-3-5)', async () => {
        const root = await openWith([
          row(1, 'Ana', 58),
          row(2, 'Beto', 51),
          row(3, 'Duda', 47),
          row(3, 'Caio', 47),
          row(5, 'Eva', 30),
        ]);
        expect(namesAt(root, 3)).toEqual(['Caio', 'Duda']);
        expect(root.textContent).not.toContain('Eva');
      });

      it('does not limit the names on a step', async () => {
        const many = Array.from({ length: 7 }, (_, index) => row(1, `Piloto ${String(index)}`, 58));
        const root = await openWith(many);
        expect(namesAt(root, 1)).toHaveLength(7);
      });

      it('does not change the title because of a tie', async () => {
        const root = await openWith([row(1, 'Ana', 58), row(1, 'Beto', 58)]);
        expect(podium(root)?.querySelector('h2')?.textContent).toBe('Pódio até agora');
      });
    });

    it('shows only the drivers there are, when the championship has less than three', async () => {
      const root = await open(ready([FINISHED, NEXT]), NEXT, { rows: rows.slice(0, 2) });
      expect(steps(root)).toEqual(['Ana 58 pts 1º', 'Beto 51 pts 2º']);
    });

    it('sits below the next stage and above the discard badge, and does not glow', async () => {
      const root = await open(ready([FINISHED, NEXT]), NEXT, { rows, discardActive: true });
      const order = [...root.children].map((child) =>
        child.tagName === 'CKM-PODIUM-CARD' ? 'podium' : child.className.split(' ')[0] || child.tagName.toLowerCase(),
      );
      expect(order.indexOf('next')).toBeLessThan(order.indexOf('podium'));
      expect(order.indexOf('podium')).toBeLessThan(order.indexOf('discard'));
      expect(podium(root)?.classList.contains('ckm-steel-card--active')).toBe(false);
    });

    it('shows after the championship is over too', async () => {
      const root = await open(ready([FINISHED]), null, { rows });
      expect(podium(root)).not.toBeNull();
    });
  });
});
