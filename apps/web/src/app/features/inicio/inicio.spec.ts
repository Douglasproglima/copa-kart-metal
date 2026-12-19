import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ChampionshipStore } from '../../state/championship-store';
import { Inicio, stageHeading } from './inicio';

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
  | { status: 'ready'; snapshot: { championship: object | null; stages: readonly StoreStage[] }; updatedAt: Date };

function ready(stages: readonly StoreStage[], championship: object | null = { id: 2 }): StoreState {
  return { status: 'ready', snapshot: { championship, stages }, updatedAt: new Date() };
}

describe('stageHeading', () => {
  it('writes only the number when the title already says it', () => {
    expect(stageHeading({ stageNumber: 5, title: 'Etapa 5' })).toBe('Etapa 5');
  });

  it('adds the title after the number when the title says something else', () => {
    expect(stageHeading({ stageNumber: 7, title: 'Final' })).toBe('Etapa 7 · Final');
  });
});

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

  it('always introduces the app, whatever the state of the data', async () => {
    const root = await open({ status: 'loading' }, null);
    expect(root.querySelector('h1')?.textContent).toContain('O campeonato dos amigos do Metal');
    expect(root.querySelector('ckm-skeleton')).not.toBeNull();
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
    expect(card?.querySelector('h2')?.textContent).toBe('Etapa 5');
    expect(card?.textContent).toContain('Kartódromo Exemplo');
    expect(card?.textContent).toContain('13/03 às 18:00');
    expect(card?.querySelector('ckm-weight-badge')?.textContent).toContain('Peso 1,5x');
    expect(card?.querySelector('ckm-countdown [role="timer"]')).not.toBeNull();
  });

  it('highlights the Final', async () => {
    const final = { ...NEXT, title: 'Final', stageNumber: 7, isFinal: true, weightTenths: 20 };
    const root = await open(ready([final]), final);
    expect(root.querySelector('.next')?.classList.contains('ckm-steel-card--active')).toBe(true);
    expect(root.querySelector('.next h2')?.textContent).toBe('Etapa 7 · Final');
    expect(root.querySelector('.badge--final')).not.toBeNull();
  });

  it('does not highlight a regular stage', async () => {
    const root = await open(ready([NEXT]), NEXT);
    expect(root.querySelector('.next')?.classList.contains('ckm-steel-card--active')).toBe(false);
  });

  it('says "Data a definir", with no countdown and no place, for an upcoming stage without a date', async () => {
    const undated = { ...NEXT, startsAt: null, location: null };
    const root = await open(ready([FINISHED, undated]), null);
    const card = root.querySelector('.next');
    expect(card?.textContent).toContain('Data a definir');
    expect(card?.querySelector('ckm-countdown')).toBeNull();
    expect(card?.querySelector('.next__location')).toBeNull();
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
});
