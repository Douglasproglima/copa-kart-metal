import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChampionshipSnapshot, ChampionshipState, ChampionshipStore } from '../../state/championship-store';
import { Regras } from './regras';

interface StageSeed {
  readonly weightTenths: number;
  readonly isFinal?: boolean;
  readonly status?: 'upcoming' | 'finished' | 'cancelled';
}

function snapshotOf(stages: readonly StageSeed[], driverCount: number): ChampionshipSnapshot {
  return {
    championship: { id: 2, name: 'Copa Exemplo' },
    stages: stages.map((stage, index) => ({
      id: 100 + index,
      stageNumber: index + 1,
      title: `Etapa ${String(index + 1)}`,
      location: null,
      startsAt: null,
      status: stage.status ?? 'upcoming',
      weightTenths: stage.weightTenths,
      isFinal: stage.isFinal ?? false,
    })),
    drivers: Array.from({ length: driverCount }, (_, index) => ({
      id: index + 1,
      name: `Piloto ${String(index + 1)}`,
      photoPath: null,
      drawOrder: null,
    })),
    results: [],
    entries: [],
  };
}

describe('Regras', () => {
  const state = signal<ChampionshipState>({ status: 'loading' });
  const load = vi.fn();
  let fixture: ComponentFixture<Regras>;
  const element = () => fixture.nativeElement as HTMLElement;
  const text = () => element().textContent.replace(/\s+/g, ' ');

  beforeEach(async () => {
    state.set({ status: 'loading' });
    load.mockClear();
    await TestBed.configureTestingModule({
      imports: [Regras],
      providers: [{ provide: ChampionshipStore, useValue: { state: state.asReadonly(), load } }],
    }).compileComponents();
    fixture = TestBed.createComponent(Regras);
    await fixture.whenStable();
  });

  async function showChampionship(stages: readonly StageSeed[], driverCount: number): Promise<void> {
    state.set({
      status: 'ready',
      source: 'supabase',
      snapshot: snapshotOf(stages, driverCount),
      updatedAt: new Date(),
    });
    await fixture.whenStable();
  }

  const weightLabels = () =>
    [...element().querySelectorAll('thead ckm-weight-badge')].map((badge) => badge.textContent.trim());
  const finalMarks = () => [...element().querySelectorAll('thead .table__final')];
  const rows = () =>
    [...element().querySelectorAll('tbody tr')].map((row) =>
      [...row.querySelectorAll('th, td')].map((cell) => cell.textContent.trim()),
    );

  it('shows the loading skeleton while the championship loads, and the rules text anyway', () => {
    expect(element().querySelector('ckm-skeleton')).not.toBeNull();
    expect(text()).toContain('Como os pontos são contados');
  });

  it('says the server is sleeping when the project is paused, and loads again on retry', async () => {
    state.set({ status: 'error', error: 'paused' });
    await fixture.whenStable();
    expect(text()).toContain('Os dados do campeonato estão fora do ar agora');
    element().querySelector('button')?.click();
    expect(load).toHaveBeenCalledOnce();
  });

  it('does not blame a sleeping server for any other server failure', async () => {
    state.set({ status: 'error', error: 'server' });
    await fixture.whenStable();
    expect(text()).toContain('Não deu para carregar');
    expect(text()).not.toContain('dormindo');
  });

  it('asks the pilot to check the connection when there is no internet', async () => {
    state.set({ status: 'error', error: 'network' });
    await fixture.whenStable();
    expect(text()).toContain('Veja se a internet do celular está ligada');
  });

  it('shows the empty state when there is no current championship', async () => {
    state.set({
      status: 'ready',
      source: 'supabase',
      snapshot: { championship: null, stages: [], drivers: [], results: [], entries: [] },
      updatedAt: new Date(),
    });
    await fixture.whenStable();
    expect(text()).toContain('Ainda sem campeonato');
  });

  it('builds a table with one column per weight, the final marked, and a row per driver', async () => {
    await showChampionship(
      [{ weightTenths: 10 }, { weightTenths: 12 }, { weightTenths: 15 }, { weightTenths: 20, isFinal: true }],
      30,
    );
    expect(weightLabels()).toEqual(['Peso 1,0x', 'Peso 1,2x', 'Peso 1,5x', 'Peso 2,0x']);
    expect(finalMarks()).toHaveLength(1);
    expect(finalMarks()[0]?.closest('th')?.textContent).toContain('Peso 2,0x');
    expect(rows()).toHaveLength(30);
    expect(rows()[0]).toEqual(['1º', '35', '42', '53', '70']);
    expect(rows()[29]).toEqual(['30º', '1', '1', '2', '2']);
  });

  it('builds the table of a championship without final, with no column marked', async () => {
    await showChampionship([{ weightTenths: 10 }, { weightTenths: 13 }], 4);
    expect(weightLabels()).toEqual(['Peso 1,0x', 'Peso 1,3x']);
    expect(rows().map((row) => row[0])).toEqual(['1º', '2º', '3º', '4º']);
    expect(finalMarks()).toHaveLength(0);
  });

  it('also keeps a list per weight under the table, for screens too narrow for it', async () => {
    await showChampionship([{ weightTenths: 10 }, { weightTenths: 12 }], 3);
    expect(element().querySelector('table')).not.toBeNull();
    expect(element().querySelector('.lists--fallback')?.querySelectorAll('.weight-list')).toHaveLength(2);
  });

  it('makes a list per weight when the weights do not fit in a table', async () => {
    await showChampionship(
      [5, 10, 12, 15, 18, 20].map((weightTenths) => ({ weightTenths })),
      3,
    );
    expect(element().querySelector('table')).toBeNull();
    expect(element().querySelectorAll('.weight-list')).toHaveLength(6);
  });

  it('explains that the table appears when the championship has drivers and stages', async () => {
    await showChampionship([], 5);
    expect(element().querySelector('table')).toBeNull();
    expect(text()).toContain('A tabela aparece quando o campeonato tiver pilotos e etapas');
  });

  it('writes the bonus, the discard and the tie-break from the rule', () => {
    expect(text()).toContain(
      'Pole position, a melhor volta na tomada de tempo: +2 pontos, mesmo sem terminar a corrida.',
    );
    expect(text()).toContain('Volta mais rápida da corrida: +2 pontos, só para quem termina a corrida.');
    expect(text()).toContain('Dá para ganhar os dois bônus na mesma corrida.');
    expect(text()).toContain('A pior etapa de cada piloto não entra na soma.');
    expect(text()).toContain('A Final sempre conta.');
    expect(text()).toContain('O descarte só começa depois de 2 etapas feitas, sem contar a Final.');
    expect(text()).toContain('Sorteio feito pela organização');
  });

  it('writes the scoring and the tie-break in simple words', () => {
    expect(text()).toContain('Se der número quebrado, arredonda: de meio ponto para cima sobe');
    expect(text()).toContain('Quem falta ou não termina a corrida não ganha pontos de posição.');
    expect(text()).toContain('Se dois ou mais pilotos terminam com os mesmos pontos, a lista abaixo decide, na ordem.');
    expect(text()).toContain('Se o campeonato não tem Final, pula para o item seguinte.');
    expect(text()).toContain('Quem chegou na frente na última etapa em que pelo menos um deles terminou a corrida.');
    expect(text()).toContain('No desempate contam todas as etapas, até a descartada');
  });
});
