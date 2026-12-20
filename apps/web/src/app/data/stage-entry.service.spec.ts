import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { InvalidDataError } from './invalid-data-error';
import { StageEntry, StageEntryService } from './stage-entry.service';

describe('StageEntryService', () => {
  let http: HttpTestingController;
  let service: StageEntryService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    service = TestBed.inject(StageEntryService);
  });

  afterEach(() => {
    http.verify();
  });

  it('asks for the entries of the championship, with the apikey', () => {
    service.fetchByChampionship(2).subscribe();
    const request = http.expectOne(
      `${environment.supabaseUrl}/rest/v1/stage_entries?championship_id=eq.2&select=stage_id,driver_id,confirmed,updated_at&order=stage_id,driver_id`,
    );
    expect(request.request.headers.get('apikey')).toBe(environment.supabasePublishableKey);
    request.flush([]);
  });

  it('converts the rows to entries, keeping the unchecked driver and the time as a date', () => {
    let entries: StageEntry[] = [];
    service.fetchByChampionship(2).subscribe((fetched) => (entries = fetched.data));
    http
      .expectOne(() => true)
      .flush([
        { stage_id: 100, driver_id: 10, confirmed: true, updated_at: '2027-01-16T00:00:00+00:00' },
        { stage_id: 100, driver_id: 11, confirmed: false, updated_at: '2027-01-16T01:30:00+00:00' },
      ]);
    expect(entries).toEqual([
      { stageId: 100, driverId: 10, confirmed: true, updatedAt: new Date('2027-01-16T00:00:00Z') },
      { stageId: 100, driverId: 11, confirmed: false, updatedAt: new Date('2027-01-16T01:30:00Z') },
    ]);
  });

  it('returns no entries for a championship without a list', () => {
    let entries: StageEntry[] | undefined;
    service.fetchByChampionship(2).subscribe((fetched) => (entries = fetched.data));
    http.expectOne(() => true).flush([]);
    expect(entries).toEqual([]);
  });

  it('fails with an invalid-data error when a row has a date that is not a date', () => {
    let failure: unknown;
    service.fetchByChampionship(2).subscribe({ error: (error: unknown) => (failure = error) });
    http.expectOne(() => true).flush([{ stage_id: 100, driver_id: 10, confirmed: true, updated_at: 'ontem' }]);
    expect(failure).toBeInstanceOf(InvalidDataError);
  });
});
