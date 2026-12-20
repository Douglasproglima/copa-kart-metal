import { signal } from '@angular/core';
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

type StoreState =
  | { status: 'loading' }
  | { status: 'error'; error: 'network' | 'paused' | 'server' }
  | { status: 'ready'; snapshot: StoreSnapshot; updatedAt: Date };

interface StoreSnapshot {
  readonly championship: object | null;
  readonly stages: readonly StoreStage[];
  readonly drivers: readonly { id: number; nickname: string }[];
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
    options: { discardActive?: boolean } = {},
  ): Promise<HTMLElement> {
    const store = {
      state: signal(state),
      nextStage: signal(next),
      standings: signal({ rows: [], discardActive: options.discardActive ?? false }),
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
    expect(root.querySelector('.intro__text')?.textContent).toContain('Aqui você acompanha as etapas');
  });

  it('shows the error state, and loads again when the driver touches retry', async () => {
    const root = await open({ status: 'error', error: 'network' }, null);
    root.querySelector<HTMLButtonElement>('ckm-error-state button')?.click();
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('tells the driver the server is asleep when the project is paused', async () => {
    const root = await open({ status: 'error', error: 'paused' }, null);
    expect(root.querySelector('ckm-error-state')?.textContent).toContain('O servidor está dormindo');
  });

  it.each(['network', 'server'] as const)('asks to check the connection when the error is %s', async (error) => {
    const root = await open({ status: 'error', error: error }, null);
    expect(root.querySelector('ckm-error-state')?.textContent).toContain('Não deu para carregar');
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
      { id: 1, nickname: 'Zeca' },
      { id: 2, nickname: 'Ana' },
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
      expect(root.textContent.replace(/\s+/g, ' ')).toContain('Lista sujeita a alteração. Atualizada em 15/01, 21h.');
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
});
