import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { InvalidDataError } from './invalid-data-error';
import { Stage, StageService } from './stage.service';
import { environment } from '../../environments/environment';

describe('StageService', () => {
  let http: HttpTestingController;
  let service: StageService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    service = TestBed.inject(StageService);
  });

  afterEach(() => {
    http.verify();
  });

  function fetchStages(rows: readonly object[]): Stage[] {
    let stages: Stage[] = [];
    service.fetchByChampionship(2).subscribe((fetched) => (stages = fetched.data));
    http.expectOne(() => true).flush(rows);
    return stages;
  }

  const stageRow = {
    id: 100,
    stage_number: 1,
    title: 'Etapa 1',
    location: 'Kartódromo Exemplo',
    starts_at: '2027-01-16T21:00:00+00:00',
    status: 'finished',
    weight: 1.2,
    is_final: false,
  };

  it('asks for the stages of the championship in stage order, with the apikey', () => {
    service.fetchByChampionship(2).subscribe();
    const request = http.expectOne(
      `${environment.supabaseUrl}/rest/v1/stages?championship_id=eq.2&select=id,stage_number,title,location,starts_at,status,weight,is_final&order=stage_number`,
    );
    expect(request.request.headers.get('apikey')).toBe(environment.supabasePublishableKey);
    request.flush([]);
  });

  it.each(['upcoming', 'finished', 'cancelled'])('accepts the status %s', (status) => {
    expect(fetchStages([{ ...stageRow, status }])[0].status).toBe(status);
  });

  it('fails the whole read when a row has a status that is not one of the three of the database', () => {
    let failure: unknown;
    service.fetchByChampionship(2).subscribe({ error: (error: unknown) => (failure = error) });
    http.expectOne(() => true).flush([{ ...stageRow, status: 'done' }]);
    expect(failure).toBeInstanceOf(InvalidDataError);
    expect((failure as InvalidDataError).message).toContain('unknown status: done');
  });

  it('converts the row to a stage with the date as a Date', () => {
    expect(fetchStages([stageRow])).toEqual([
      {
        id: 100,
        stageNumber: 1,
        title: 'Etapa 1',
        location: 'Kartódromo Exemplo',
        startsAt: new Date('2027-01-16T21:00:00Z'),
        status: 'finished',
        weightTenths: 12,
        isFinal: false,
      },
    ]);
  });

  it.each([
    [0.1, 1],
    [1.0, 10],
    [2.3, 23],
    [5.0, 50],
  ])('converts the weight %s to %s tenths', (weight, tenths) => {
    expect(fetchStages([{ ...stageRow, weight }])[0]?.weightTenths).toBe(tenths);
  });

  it('keeps a stage without date as null', () => {
    expect(fetchStages([{ ...stageRow, starts_at: null, status: 'upcoming' }])[0]?.startsAt).toBeNull();
  });

  it('keeps the final marker and the cancelled status', () => {
    const stage = fetchStages([{ ...stageRow, is_final: true, status: 'cancelled' }]).at(0);
    expect(stage?.isFinal).toBe(true);
    expect(stage?.status).toBe('cancelled');
  });

  it('returns no stages for a championship without stages', () => {
    expect(fetchStages([])).toEqual([]);
  });
});
