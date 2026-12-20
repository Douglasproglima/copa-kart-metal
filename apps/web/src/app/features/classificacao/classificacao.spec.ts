import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { StandingsInput } from '@copa-kart-metal/shared';
import { ChampionshipStore } from '../../state/championship-store';
import { Classificacao } from './classificacao';

interface StoreStage {
  readonly id: number;
  readonly stageNumber: number;
  readonly title: string;
  readonly startsAt: Date | null;
  readonly status: 'upcoming' | 'finished' | 'cancelled';
  readonly weightTenths: number;
  readonly isFinal: boolean;
}

const NEXT_STAGE: StoreStage = {
  id: 12,
  stageNumber: 3,
  title: 'Etapa 3',
  startsAt: new Date('2027-02-13T21:00:00Z'),
  status: 'upcoming',
  weightTenths: 12,
  isFinal: false,
};

const FINISHED_STAGES: readonly StoreStage[] = [
  { ...NEXT_STAGE, id: 10, stageNumber: 1, title: 'Etapa 1', startsAt: null, status: 'finished' },
  { ...NEXT_STAGE, id: 11, stageNumber: 2, title: 'Etapa 2', startsAt: null, status: 'finished' },
];

const DRIVERS = [
  { id: '1', nickname: 'Ana', drawOrder: null },
  { id: '2', nickname: 'Beto', drawOrder: null },
  { id: '3', nickname: 'Caio', drawOrder: null },
];

function completed(driverId: string, stageId: string, position: number) {
  return { driverId, stageId, completed: true as const, position, pole: false, fastestLap: false };
}

function notCompleted(driverId: string, stageId: string) {
  return { driverId, stageId, completed: false as const, position: null, pole: false, fastestLap: false };
}

const INPUT: StandingsInput = {
  stages: [
    { id: '10', number: 1, status: 'finished', weightTenths: 12, isFinal: false },
    { id: '11', number: 2, status: 'finished', weightTenths: 12, isFinal: false },
    { id: '12', number: 3, status: 'upcoming', weightTenths: 12, isFinal: false },
  ],
  drivers: DRIVERS,
  results: [
    completed('1', '10', 1),
    { ...completed('2', '10', 2), pole: true },
    notCompleted('3', '10'),
    { ...completed('2', '11', 1), fastestLap: true },
    completed('1', '11', 2),
    completed('3', '11', 3),
  ],
};

type StoreState =
  | { status: 'loading' }
  | { status: 'error'; error: 'network' | 'paused' | 'server' }
  | { status: 'ready'; snapshot: { championship: object | null; stages: readonly StoreStage[] }; updatedAt: Date };

function readyState(championship: object | null, stages: readonly StoreStage[]): StoreState {
  return { status: 'ready', snapshot: { championship, stages }, updatedAt: new Date() };
}

describe('Classificacao', () => {
  let fixture: ComponentFixture<Classificacao>;
  const load = vi.fn();
  const ensureLoaded = vi.fn();

  async function open(state: StoreState, input: StandingsInput | null, next: StoreStage | null): Promise<HTMLElement> {
    const store = {
      state: signal(state),
      standingsInput: signal(input),
      nextStage: signal(next),
      load,
      ensureLoaded,
    };
    await TestBed.configureTestingModule({
      imports: [Classificacao],
      providers: [{ provide: ChampionshipStore, useValue: store }],
    }).compileComponents();
    fixture = TestBed.createComponent(Classificacao);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  function openReady(): Promise<HTMLElement> {
    return open(readyState({ id: 2 }, [...FINISHED_STAGES, NEXT_STAGE]), INPUT, NEXT_STAGE);
  }

  afterEach(() => {
    load.mockClear();
    ensureLoaded.mockClear();
  });

  it('asks the store to load the data once, when it opens', async () => {
    await open({ status: 'loading' }, null, null);
    expect(ensureLoaded).toHaveBeenCalledTimes(1);
  });

  it('shows the loading skeleton while the data is on its way', async () => {
    const root = await open({ status: 'loading' }, null, null);
    expect(root.querySelector('ckm-skeleton')).not.toBeNull();
  });

  it('shows the error state, and loads again when the driver touches retry', async () => {
    const root = await open({ status: 'error', error: 'server' }, null, null);
    expect(root.querySelector('ckm-error-state')).not.toBeNull();
    root.querySelector<HTMLButtonElement>('ckm-error-state button')?.click();
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('tells the driver the server is asleep when the project is paused', async () => {
    const root = await open({ status: 'error', error: 'paused' }, null, null);
    expect(root.querySelector('ckm-error-state')?.textContent).toContain('O servidor está dormindo');
  });

  it.each(['network', 'server'] as const)('asks to check the connection when the error is %s', async (error) => {
    const root = await open({ status: 'error', error: error }, null, null);
    expect(root.querySelector('ckm-error-state')?.textContent).toContain('Não deu para carregar');
    expect(root.querySelector('ckm-error-state')?.textContent).not.toContain('dormindo');
  });

  it('shows the empty state when there is no current championship', async () => {
    const root = await open(readyState(null, []), null, null);
    expect(root.querySelector('ckm-empty-state')?.textContent).toContain('Ainda sem campeonato');
  });

  it('shows the empty state until the first stage is finished', async () => {
    const upcomingInput: StandingsInput = { ...INPUT, stages: [{ ...INPUT.stages[2], number: 1 }], results: [] };
    const root = await open(readyState({ id: 2 }, [NEXT_STAGE]), upcomingInput, NEXT_STAGE);
    expect(root.querySelector('ckm-empty-state')?.textContent).toContain('primeira etapa');
  });

  it('lists the standings in order, with the change and the bonus of the last stage', async () => {
    const root = await openReady();
    const rows = Array.from(root.querySelectorAll('ckm-ranking-row'));
    expect(rows.map((row) => row.querySelector('.nickname')?.textContent)).toEqual(['Beto', 'Ana', 'Caio']);
    expect(rows[0].querySelector('.bonus')?.textContent).toBe('Volta + rápida +2');
    expect(rows[0].querySelector('.change')?.getAttribute('aria-label')).toBe('Subiu 1 posição');
    expect(rows[1].querySelector('.change')?.getAttribute('aria-label')).toBe('Caiu 1 posição');
  });

  it('shows the discard badge once, at the top, when the discard is active', async () => {
    const root = await openReady();
    expect(root.querySelectorAll('ckm-discard-badge')).toHaveLength(1);
  });

  it('shows the next race with its date in Sao Paulo time and its weight', async () => {
    const card = (await openReady()).querySelector('.next');
    expect(card?.textContent).toContain('Etapa 3 · 13/02 às 18:00');
    expect(card?.textContent).toContain('Peso 1,2x');
  });

  it('shows no next race card when there is no dated upcoming stage', async () => {
    const root = await open(readyState({ id: 2 }, FINISHED_STAGES), INPUT, null);
    expect(root.querySelector('.next')).toBeNull();
  });

  it('opens the points of each stage in the same list, with the discarded stage marked, and closes it again', async () => {
    const root = await openReady();
    expect(root.querySelector('.stage-points')).toBeNull();
    root.querySelector<HTMLButtonElement>('ckm-ranking-row button')?.click();
    await fixture.whenStable();
    expect(root.querySelector('.stage-points')?.textContent).toContain('Etapa 1');
    expect(root.querySelector('.stage-points__discarded')?.textContent).toContain('descartada');
    root.querySelector<HTMLButtonElement>('ckm-ranking-row button')?.click();
    await fixture.whenStable();
    expect(root.querySelector('.stage-points')).toBeNull();
  });

  async function openDetailOf(rowIndex: number, input: StandingsInput = INPUT): Promise<string[]> {
    const root = await open(readyState({ id: 2 }, [...FINISHED_STAGES, NEXT_STAGE]), input, NEXT_STAGE);
    root.querySelectorAll<HTMLButtonElement>('ckm-ranking-row button')[rowIndex].click();
    await fixture.whenStable();
    return Array.from(root.querySelectorAll('.stage-points__line')).map((line) =>
      Array.from(line.children, (part) => part.textContent.trim()).join(' '),
    );
  }

  it('writes each stage of a driver with the position and the points, the bonus and the discarded stage', async () => {
    const lines = await openDetailOf(0);
    expect(lines).toEqual(['Etapa 1 · 2º · 40 pts Pole +2 (descartada)', 'Etapa 2 · 1º · 44 pts Volta + rápida +2']);
  });

  it('strikes through the discarded stage and not the other one', async () => {
    const root = await open(readyState({ id: 2 }, [...FINISHED_STAGES, NEXT_STAGE]), INPUT, NEXT_STAGE);
    root.querySelector<HTMLButtonElement>('ckm-ranking-row button')?.click();
    await fixture.whenStable();
    const struck = Array.from(root.querySelectorAll('.stage-points__discarded')).map((line) => line.textContent);
    expect(struck).toHaveLength(1);
    expect(struck[0]).toContain('Etapa 1');
  });

  it('says "Não completou" for the stage a driver ran and did not complete', async () => {
    const lines = await openDetailOf(2);
    expect(lines).toContain('Etapa 1 · Não completou · 0 pts (descartada)');
  });

  it('says "Faltou" for the stage in which the driver has no result', async () => {
    const withoutCaioInStage2: StandingsInput = {
      ...INPUT,
      results: INPUT.results.filter((result) => !(result.driverId === '3' && result.stageId === '11')),
    };
    const lines = await openDetailOf(2, withoutCaioInStage2);
    expect(lines.some((line) => line.startsWith('Etapa 2 · Faltou · 0 pts'))).toBe(true);
  });

  it('shows the result of the chosen stage on the by-stage tab, with "Não completou"', async () => {
    const root = await openReady();
    root.querySelector<HTMLButtonElement>('#tab-by-stage')?.click();
    await fixture.whenStable();
    const select = root.querySelector<HTMLSelectElement>('select');
    expect(Array.from(select?.options ?? []).map((option) => option.textContent.trim())).toEqual([
      'Etapa 1',
      'Etapa 2',
    ]);
    if (select) {
      select.value = '1';
      select.dispatchEvent(new Event('change'));
    }
    await fixture.whenStable();
    const rows = Array.from(root.querySelectorAll('.stage-row'));
    expect(rows.map((row) => row.querySelector('.stage-row__nickname')?.textContent)).toEqual(['Ana', 'Beto', 'Caio']);
    expect(rows[1].textContent).toContain('Pole +2');
    expect(rows[2].textContent).toContain('Não completou');
  });
});
