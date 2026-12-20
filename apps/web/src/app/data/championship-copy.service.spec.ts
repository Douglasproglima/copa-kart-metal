import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { ChampionshipCopy, ChampionshipCopyService } from './championship-copy.service';
import { InvalidDataError } from './invalid-data-error';

const timestamps = { created_at: '2026-12-19T22:55:29.495636+00:00', updated_at: '2026-12-19T22:55:29.495636+00:00' };

const COPY_FILE = {
  generatedAt: '2026-12-20T12:19:39Z',
  championships: [
    { id: 1, name: 'Copa Antiga', is_current: false, ...timestamps },
    { id: 2, name: 'Copa Exemplo 2027', is_current: true, ...timestamps },
  ],
  drivers: [
    { id: 11, championship_id: 2, nickname: 'Relâmpago', photo_path: null, draw_order: null, ...timestamps },
    { id: 10, championship_id: 2, nickname: 'Dinamite', photo_path: null, draw_order: 1, ...timestamps },
    {
      id: 12,
      championship_id: 2,
      nickname: null,
      first_name: 'Ana Paula',
      photo_path: null,
      draw_order: null,
      ...timestamps,
    },
    { id: 9, championship_id: 1, nickname: 'Antigo', photo_path: null, draw_order: null, ...timestamps },
  ],
  stages: [
    {
      id: 21,
      championship_id: 2,
      stage_number: 2,
      title: 'Etapa 2',
      location: 'Kartódromo Exemplo',
      starts_at: '2027-01-30T21:00:00+00:00',
      status: 'upcoming',
      weight: 1.2,
      is_final: false,
      ...timestamps,
    },
    {
      id: 20,
      championship_id: 2,
      stage_number: 1,
      title: 'Etapa 1',
      location: null,
      starts_at: null,
      status: 'finished',
      weight: 1.0,
      is_final: false,
      ...timestamps,
    },
    {
      id: 5,
      championship_id: 1,
      stage_number: 1,
      title: 'Etapa antiga',
      location: null,
      starts_at: null,
      status: 'finished',
      weight: 1.0,
      is_final: false,
      ...timestamps,
    },
  ],
  race_results: [
    {
      id: 2,
      championship_id: 2,
      stage_id: 20,
      driver_id: 11,
      completed: true,
      finish_position: 2,
      pole: false,
      fastest_lap: false,
      kart_number: 7,
      ...timestamps,
    },
    {
      id: 1,
      championship_id: 2,
      stage_id: 20,
      driver_id: 10,
      completed: true,
      finish_position: 1,
      pole: true,
      fastest_lap: true,
      kart_number: null,
      ...timestamps,
    },
    {
      id: 3,
      championship_id: 1,
      stage_id: 5,
      driver_id: 9,
      completed: true,
      finish_position: 1,
      pole: false,
      fastest_lap: false,
      kart_number: null,
      ...timestamps,
    },
  ],
  stage_entries: [
    {
      id: 1,
      championship_id: 2,
      stage_id: 21,
      driver_id: 10,
      confirmed: true,
      created_at: timestamps.created_at,
      updated_at: '2026-12-19T18:00:00+00:00',
    },
  ],
};

describe('ChampionshipCopyService', () => {
  let http: HttpTestingController;
  let service: ChampionshipCopyService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    service = TestBed.inject(ChampionshipCopyService);
  });

  afterEach(() => {
    http.verify();
  });

  function read(body: object | string): { copy?: ChampionshipCopy; failure?: unknown } {
    const result: { copy?: ChampionshipCopy; failure?: unknown } = {};
    service.fetch().subscribe({
      next: (copy) => (result.copy = copy),
      error: (error: unknown) => (result.failure = error),
    });
    http.expectOne(environment.snapshotUrl).flush(body);
    return result;
  }

  it('reads the file at the URL of the environment, with no apikey, which only the database asks for', () => {
    service.fetch().subscribe();
    const request = http.expectOne(environment.snapshotUrl);
    expect(request.request.method).toBe('GET');
    expect(request.request.headers.has('apikey')).toBe(false);
    request.flush(COPY_FILE);
  });

  it('tells when the copy was made', () => {
    expect(read(COPY_FILE).copy?.generatedAt).toEqual(new Date('2026-12-20T12:19:39Z'));
  });

  it('keeps only the current championship, with the same filter the database read has', () => {
    const { copy } = read(COPY_FILE);
    expect(copy?.championship).toEqual({ id: 2, name: 'Copa Exemplo 2027' });
    expect(copy?.stages.map((stage) => stage.title)).toEqual(['Etapa 1', 'Etapa 2']);
    expect(copy?.drivers.map((driver) => driver.id)).toEqual([10, 11, 12]);
    expect(copy?.results.map((result) => result.driverId)).toEqual([10, 11]);
    expect(copy?.entries).toHaveLength(1);
  });

  it('converts the rows with the same conversion of the database read', () => {
    const { copy } = read(COPY_FILE);
    expect(copy?.stages[1]).toEqual({
      id: 21,
      stageNumber: 2,
      title: 'Etapa 2',
      location: 'Kartódromo Exemplo',
      startsAt: new Date('2027-01-30T21:00:00Z'),
      status: 'upcoming',
      weightTenths: 12,
      isFinal: false,
    });
    expect(copy?.results[0]).toEqual({
      stageId: 20,
      driverId: 10,
      completed: true,
      finishPosition: 1,
      pole: true,
      fastestLap: true,
    });
    expect(copy?.entries[0]).toEqual({
      stageId: 21,
      driverId: 10,
      confirmed: true,
      updatedAt: new Date('2026-12-19T18:00:00Z'),
    });
  });

  it('writes the driver name the same way the screens do, also when the file has no first_name column yet', () => {
    const { copy } = read(COPY_FILE);
    expect(copy?.drivers.map((driver) => driver.name)).toEqual(['Dinamite', 'Relâmpago', 'Ana Paula']);
  });

  it('has no championship and no list when no championship is the current one', () => {
    const copy = read({
      ...COPY_FILE,
      championships: COPY_FILE.championships.map((championship) => ({ ...championship, is_current: false })),
    }).copy;
    expect(copy?.championship).toBeNull();
    expect([copy?.stages, copy?.drivers, copy?.results, copy?.entries]).toEqual([[], [], [], []]);
  });

  it('reads a file that has no stage_entries, as the confirmed list is a complement', () => {
    const withoutEntries = { ...COPY_FILE, stage_entries: undefined };
    expect(read(withoutEntries).copy?.entries).toEqual([]);
  });

  it.each([
    ['a body that is not an object', 'oops'],
    ['no generatedAt', { ...COPY_FILE, generatedAt: undefined }],
    ['a generatedAt that is not a date', { ...COPY_FILE, generatedAt: 'ontem' }],
    ['a table that is not a list', { ...COPY_FILE, stages: {} }],
    ['no table of drivers', { ...COPY_FILE, drivers: undefined }],
  ])('fails on %s', (_case, body) => {
    expect(read(body).failure).toBeInstanceOf(InvalidDataError);
  });

  it('fails when a stage of the file has a status that is not one of the three of the database', () => {
    const stages = COPY_FILE.stages.map((stage, index) => (index === 0 ? { ...stage, status: 'done' } : stage));
    expect(read({ ...COPY_FILE, stages }).failure).toBeInstanceOf(InvalidDataError);
  });

  it('fails with the cause in the message, so whoever reads the console finds the problem', () => {
    expect((read('oops').failure as InvalidDataError).message).toBe('The copy of the data is not an object');
  });

  it('fails when the file does not come', () => {
    let failure: unknown;
    service.fetch().subscribe({ error: (error: unknown) => (failure = error) });
    http.expectOne(environment.snapshotUrl).flush('not found', { status: 404, statusText: 'Not Found' });
    expect(failure).toBeDefined();
  });
});
