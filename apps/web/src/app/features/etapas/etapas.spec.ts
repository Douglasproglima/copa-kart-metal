import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChampionshipSnapshot, ChampionshipState, ChampionshipStore } from '../../state/championship-store';
import { Etapas } from './etapas';

const readySnapshot = (
  stages: ChampionshipSnapshot['stages'],
  entries: ChampionshipSnapshot['entries'] = [],
): ChampionshipState => ({
  status: 'ready',
  source: 'supabase',
  updatedAt: new Date(),
  snapshot: {
    championship: { id: 2, name: 'Copa Exemplo' },
    stages,
    drivers: [{ id: 1, name: 'Piloto 01', photoPath: null, drawOrder: null }],
    results: [
      {
        stageId: 100,
        driverId: 1,
        completed: true,
        finishPosition: 1,
        pole: false,
        fastestLap: false,
        kartNumber: null,
      },
    ],
    entries,
  },
});

const stage = (
  id: number,
  overrides: Partial<ChampionshipSnapshot['stages'][number]> = {},
): ChampionshipSnapshot['stages'][number] => ({
  id: 99 + id,
  stageNumber: id,
  title: `Etapa ${String(id)}`,
  location: 'Kartódromo Exemplo',
  startsAt: new Date('2027-01-16T21:00:00Z'),
  status: 'upcoming',
  weightTenths: 10,
  isFinal: false,
  ...overrides,
});

describe('Etapas', () => {
  const state = signal<ChampionshipState>({ status: 'loading' });
  const nextStage = signal<{ id: number } | null>(null);
  const load = vi.fn();
  let fixture: ComponentFixture<Etapas>;
  const element = () => fixture.nativeElement as HTMLElement;
  const text = () => element().textContent.replace(/\s+/g, ' ');

  beforeEach(async () => {
    state.set({ status: 'loading' });
    nextStage.set(null);
    load.mockClear();
    await TestBed.configureTestingModule({
      imports: [Etapas],
      providers: [{ provide: ChampionshipStore, useValue: { state: state.asReadonly(), nextStage, load } }],
    }).compileComponents();
    fixture = TestBed.createComponent(Etapas);
    await fixture.whenStable();
  });

  async function show(next: ChampionshipState): Promise<void> {
    state.set(next);
    await fixture.whenStable();
  }

  it('shows the loading skeleton while the data loads', () => {
    expect(element().querySelector('ckm-skeleton')).not.toBeNull();
  });

  it('says the server is sleeping when the project is paused, and loads again on retry', async () => {
    await show({ status: 'error', error: 'paused' });
    expect(text()).toContain('Os dados do campeonato estão fora do ar agora');
    element().querySelector('button')?.click();
    expect(load).toHaveBeenCalledOnce();
  });

  it('says the system did not answer, without blaming a sleeping server, when the server fails', async () => {
    await show({ status: 'error', error: 'server' });
    expect(text()).toContain('O sistema do campeonato não respondeu.');
    expect(text()).not.toContain('dormindo');
  });

  it('says there is no internet when the network fails', async () => {
    await show({ status: 'error', error: 'network' });
    expect(text()).toContain('Sem internet.');
  });

  it('shows the empty state when there is no current championship', async () => {
    await show({
      status: 'ready',
      source: 'supabase',
      updatedAt: new Date(),
      snapshot: { championship: null, stages: [], drivers: [], results: [], entries: [] },
    });
    expect(text()).toContain('Ainda sem campeonato');
  });

  it('shows a message when the championship has no stages yet', async () => {
    await show(readySnapshot([]));
    expect(text()).toContain('Sem etapas por enquanto');
  });

  it('lists all stages in order: the finished with the winner, the cancelled, the next one and the one without date', async () => {
    nextStage.set({ id: 102 });
    await show(
      readySnapshot([
        stage(4, { startsAt: null }),
        stage(1, { status: 'finished' }),
        stage(3),
        stage(2, { status: 'cancelled' }),
        stage(5, { isFinal: true, weightTenths: 20 }),
      ]),
    );
    const cards = [...element().querySelectorAll('ckm-stage-card')].map((card) =>
      card.textContent.replace(/\s+/g, ' '),
    );
    expect(cards).toHaveLength(5);
    expect(cards[0]).toContain('Vencedor: Piloto 01');
    expect(cards[1]).toContain('Cancelada');
    expect(cards[2]).toContain('Próxima corrida');
    expect(cards[3]).toContain('Data a definir');
    expect(cards[4]).toContain('Peso 2,0x');
  });

  it('shows the confirmed drivers only on the card of the next stage', async () => {
    nextStage.set({ id: 101 });
    const confirmedAt = new Date('2027-01-16T00:00:00Z');
    await show(
      readySnapshot(
        [stage(1, { status: 'finished' }), stage(2)],
        [
          { stageId: 100, driverId: 1, confirmed: true, updatedAt: confirmedAt },
          { stageId: 101, driverId: 1, confirmed: true, updatedAt: confirmedAt },
        ],
      ),
    );
    const cards = [...element().querySelectorAll('ckm-stage-card')];
    expect(cards[0]?.textContent).not.toContain('confirmado');
    expect(cards[1]?.textContent.replace(/\s+/g, ' ')).toContain('1 piloto confirmado');
  });
});
