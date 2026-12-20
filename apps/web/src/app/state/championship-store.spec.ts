import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ChampionshipStore } from './championship-store';

const CHAMPIONSHIP_ROW = { id: 2, name: 'Copa Exemplo 2027' };
const STAGE_ROWS = [
  {
    id: 20,
    stage_number: 1,
    title: 'Etapa 1',
    location: null,
    starts_at: null,
    status: 'finished',
    weight: 1.0,
    is_final: false,
  },
  {
    id: 21,
    stage_number: 2,
    title: 'Etapa 2',
    location: null,
    starts_at: null,
    status: 'upcoming',
    weight: 1.2,
    is_final: false,
  },
];
const DRIVER_ROWS = [
  { id: 1, nickname: 'Piloto 01', first_name: null, photo_path: null, draw_order: null },
  { id: 2, nickname: 'Piloto 02', first_name: null, photo_path: null, draw_order: null },
];
const RESULT_ROWS = [
  {
    stage_id: 20,
    driver_id: 1,
    completed: true,
    finish_position: 1,
    pole: false,
    fastest_lap: true,
    kart_number: null,
  },
  {
    stage_id: 20,
    driver_id: 2,
    completed: true,
    finish_position: 2,
    pole: true,
    fastest_lap: false,
    kart_number: null,
  },
];
const ENTRY_ROWS = [
  { stage_id: 21, driver_id: 1, confirmed: true, updated_at: '2026-12-19T18:00:00+00:00' },
  { stage_id: 21, driver_id: 2, confirmed: false, updated_at: '2026-12-19T19:00:00+00:00' },
];

describe('ChampionshipStore', () => {
  let http: HttpTestingController;
  let store: ChampionshipStore;

  function flushTable(table: string, body: object, date?: string): void {
    const request = http.expectOne((candidate) => candidate.url.endsWith(`/rest/v1/${table}`));
    request.flush(body, date ? { headers: { Date: date } } : {});
  }

  function flushAllTables(date?: string): void {
    flushTable('championships', [CHAMPIONSHIP_ROW], date);
    flushTable('stages', STAGE_ROWS, date);
    flushTable('drivers', DRIVER_ROWS, date);
    flushTable('race_results', RESULT_ROWS, date);
    flushTable('stage_entries', ENTRY_ROWS, date);
  }

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    store = TestBed.inject(ChampionshipStore);
  });

  afterEach(() => {
    http.verify();
  });

  it('starts in the loading state, with no standings', () => {
    expect(store.state()).toEqual({ status: 'loading' });
    expect(store.standings()).toBeNull();
  });

  it('asks for the current championship first, and for the rest only after it arrives', () => {
    store.load();
    http.expectNone((candidate) => candidate.url.endsWith('/rest/v1/stages'));
    flushTable('championships', [CHAMPIONSHIP_ROW]);
    expect(
      http
        .match((candidate) => candidate.url.includes('/rest/v1/'))
        .map((request) => request.request.params.get('championship_id')),
    ).toEqual(['eq.2', 'eq.2', 'eq.2', 'eq.2']);
  });

  it('becomes ready with the data of the five resources and computes the standings', () => {
    store.load();
    flushAllTables();
    const state = store.state();
    expect(state.status).toBe('ready');
    const standings = store.standings();
    expect(standings?.rows.map((row) => [row.name, row.position, row.total])).toEqual([
      ['Piloto 01', 1, 37],
      ['Piloto 02', 2, 34],
    ]);
  });

  it('dates the data by the oldest Date header of the five responses', () => {
    store.load();
    flushTable('championships', [CHAMPIONSHIP_ROW], 'Sat, 19 Dec 2026 21:00:00 GMT');
    flushTable('stages', STAGE_ROWS, 'Sat, 19 Dec 2026 20:00:00 GMT');
    flushTable('drivers', DRIVER_ROWS, 'Sat, 19 Dec 2026 21:30:00 GMT');
    flushTable('race_results', RESULT_ROWS, 'Sat, 19 Dec 2026 21:10:00 GMT');
    flushTable('stage_entries', ENTRY_ROWS, 'Sat, 19 Dec 2026 21:20:00 GMT');
    const state = store.state();
    expect(state.status === 'ready' && state.updatedAt.toISOString()).toBe('2026-12-19T20:00:00.000Z');
  });

  it('is ready with a championship that has no stages, and every driver at zero', () => {
    store.load();
    flushTable('championships', [CHAMPIONSHIP_ROW]);
    flushTable('stages', []);
    flushTable('drivers', DRIVER_ROWS);
    flushTable('race_results', []);
    flushTable('stage_entries', []);
    expect(store.standings()?.rows.map((row) => row.total)).toEqual([0, 0]);
    expect(store.standings()?.discardActive).toBe(false);
  });

  it('is ready without standings when no championship is current, and asks for nothing else', () => {
    store.load();
    flushTable('championships', []);
    const state = store.state();
    expect(state.status === 'ready' && state.snapshot.championship).toBeNull();
    expect(store.standings()).toBeNull();
  });

  it('reports a network error when the project cannot be reached', () => {
    store.load();
    http.expectOne(() => true).error(new ProgressEvent('error'), { status: 0 });
    expect(store.state()).toEqual({ status: 'error', error: 'network' });
  });

  it('reports a paused project when the platform answers 540', () => {
    store.load();
    http.expectOne(() => true).flush('project paused', { status: 540, statusText: 'Project Paused' });
    expect(store.state()).toEqual({ status: 'error', error: 'paused' });
  });

  it('reports a paused project when a later request answers 540', () => {
    store.load();
    flushTable('championships', [CHAMPIONSHIP_ROW]);
    const first = http.match((candidate) => candidate.url.includes('/rest/v1/')).at(0);
    first?.flush('project paused', { status: 540, statusText: 'Project Paused' });
    expect(store.state()).toEqual({ status: 'error', error: 'paused' });
  });

  it('reports a server error when the project answers with another failure', () => {
    store.load();
    http.expectOne(() => true).flush('paused', { status: 503, statusText: 'Service Unavailable' });
    expect(store.state()).toEqual({ status: 'error', error: 'server' });
  });

  it('reports a server error when one of the later requests fails', () => {
    store.load();
    flushTable('championships', [CHAMPIONSHIP_ROW]);
    flushTable('stages', STAGE_ROWS);
    http
      .expectOne((candidate) => candidate.url.endsWith('/rest/v1/drivers'))
      .flush('error', { status: 500, statusText: 'Error' });
    expect(store.state()).toEqual({ status: 'error', error: 'server' });
    http.match(() => true);
  });

  it('goes back to loading and recovers when it is loaded again after an error', () => {
    store.load();
    http.expectOne(() => true).flush('paused', { status: 503, statusText: 'Service Unavailable' });
    store.load();
    expect(store.state()).toEqual({ status: 'loading' });
    flushAllTables();
    expect(store.state().status).toBe('ready');
  });

  it('drops the request in flight when it is loaded again', () => {
    store.load();
    store.load();
    const requests = http.match((candidate) => candidate.url.endsWith('/rest/v1/championships'));
    expect(requests.map((request) => request.cancelled)).toEqual([true, false]);
  });

  it('loads only once when asked to ensure it is loaded, but loads again when asked to load', () => {
    store.ensureLoaded();
    store.ensureLoaded();
    flushAllTables();
    store.ensureLoaded();
    http.expectNone(() => true);
    store.load();
    flushAllTables();
    expect(store.state().status).toBe('ready');
  });

  it('points to the first upcoming stage that has a date as the next stage', () => {
    store.load();
    flushTable('championships', [CHAMPIONSHIP_ROW]);
    flushTable('stages', [
      { ...STAGE_ROWS[0], status: 'finished' },
      { ...STAGE_ROWS[1], id: 22, stage_number: 3, starts_at: null, status: 'upcoming' },
      { ...STAGE_ROWS[1], starts_at: '2027-01-30T21:00:00+00:00' },
    ]);
    flushTable('drivers', DRIVER_ROWS);
    flushTable('race_results', RESULT_ROWS);
    flushTable('stage_entries', []);
    expect(store.nextStage()?.stageNumber).toBe(2);
  });

  it('has no next stage while loading or when every dated stage is done', () => {
    expect(store.nextStage()).toBeNull();
    store.load();
    flushAllTables();
    expect(store.nextStage()).toBeNull();
  });

  it('keeps the entries of the stages, with the unchecked driver, in the snapshot', () => {
    store.load();
    flushAllTables();
    const state = store.state();
    expect(state.status === 'ready' && state.snapshot.entries).toEqual([
      { stageId: 21, driverId: 1, confirmed: true, updatedAt: new Date('2026-12-19T18:00:00Z') },
      { stageId: 21, driverId: 2, confirmed: false, updatedAt: new Date('2026-12-19T19:00:00Z') },
    ]);
  });

  it('stays ready, with no entries, when only the entries cannot be read', () => {
    store.load();
    flushTable('championships', [CHAMPIONSHIP_ROW]);
    flushTable('stages', [STAGE_ROWS[0], { ...STAGE_ROWS[1], starts_at: '2027-01-30T21:00:00+00:00' }]);
    flushTable('drivers', DRIVER_ROWS);
    flushTable('race_results', RESULT_ROWS);
    http
      .expectOne((candidate) => candidate.url.endsWith('/rest/v1/stage_entries'))
      .flush('error', { status: 500, statusText: 'Error' });
    const state = store.state();
    expect(state.status).toBe('ready');
    expect(state.status === 'ready' && state.snapshot.entries).toEqual([]);
    expect(store.standings()?.rows).toHaveLength(2);
    expect(store.nextStage()?.stageNumber).toBe(2);
  });

  it('stays ready when the entries cannot be reached, as in the first offline open after an update', () => {
    store.load();
    flushTable('championships', [CHAMPIONSHIP_ROW]);
    flushTable('stages', STAGE_ROWS);
    flushTable('drivers', DRIVER_ROWS);
    flushTable('race_results', RESULT_ROWS);
    http
      .expectOne((candidate) => candidate.url.endsWith('/rest/v1/stage_entries'))
      .error(new ProgressEvent('error'), { status: 0 });
    expect(store.state().status).toBe('ready');
  });

  it('does not date the data by the entries it could not read', () => {
    store.load();
    flushTable('championships', [CHAMPIONSHIP_ROW], 'Sat, 19 Dec 2026 21:00:00 GMT');
    flushTable('stages', STAGE_ROWS, 'Sat, 19 Dec 2026 21:10:00 GMT');
    flushTable('drivers', DRIVER_ROWS, 'Sat, 19 Dec 2026 21:20:00 GMT');
    flushTable('race_results', RESULT_ROWS, 'Sat, 19 Dec 2026 21:30:00 GMT');
    http
      .expectOne((candidate) => candidate.url.endsWith('/rest/v1/stage_entries'))
      .flush('error', { status: 500, statusText: 'Error' });
    const state = store.state();
    expect(state.status === 'ready' && state.updatedAt.toISOString()).toBe('2026-12-19T21:00:00.000Z');
  });

  it.each(['stages', 'drivers', 'race_results'])('still reports an error when the %s cannot be read', (table) => {
    store.load();
    flushTable('championships', [CHAMPIONSHIP_ROW]);
    http
      .expectOne((candidate) => candidate.url.endsWith(`/rest/v1/${table}`))
      .flush('error', { status: 500, statusText: 'Error' });
    expect(store.state()).toEqual({ status: 'error', error: 'server' });
    http.match(() => true);
  });
});
