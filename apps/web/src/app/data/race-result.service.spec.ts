import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { RaceResult, RaceResultService } from './race-result.service';
import { environment } from '../../environments/environment';

describe('RaceResultService', () => {
  let http: HttpTestingController;
  let service: RaceResultService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    service = TestBed.inject(RaceResultService);
  });

  afterEach(() => {
    http.verify();
  });

  it('asks for the results of the championship, with the apikey', () => {
    service.fetchByChampionship(2).subscribe();
    const request = http.expectOne(
      `${environment.supabaseUrl}/rest/v1/race_results?championship_id=eq.2&select=stage_id,driver_id,completed,finish_position,pole,fastest_lap,kart_number&order=stage_id,driver_id`,
    );
    expect(request.request.headers.get('apikey')).toBe(environment.supabasePublishableKey);
    request.flush([]);
  });

  it('converts the rows to results, keeping the driver who did not complete without a position', () => {
    let results: RaceResult[] = [];
    service.fetchByChampionship(2).subscribe((fetched) => (results = fetched.data));
    http
      .expectOne(() => true)
      .flush([
        {
          stage_id: 100,
          driver_id: 10,
          completed: true,
          finish_position: 1,
          pole: false,
          fastest_lap: true,
          kart_number: 7,
        },
        {
          stage_id: 100,
          driver_id: 11,
          completed: false,
          finish_position: null,
          pole: true,
          fastest_lap: false,
          kart_number: null,
        },
      ]);
    expect(results).toEqual([
      { stageId: 100, driverId: 10, completed: true, finishPosition: 1, pole: false, fastestLap: true, kartNumber: 7 },
      {
        stageId: 100,
        driverId: 11,
        completed: false,
        finishPosition: null,
        pole: true,
        fastestLap: false,
        kartNumber: null,
      },
    ]);
  });

  it('returns no results for a championship without results', () => {
    let results: RaceResult[] | undefined;
    service.fetchByChampionship(2).subscribe((fetched) => (results = fetched.data));
    http.expectOne(() => true).flush([]);
    expect(results).toEqual([]);
  });
});
