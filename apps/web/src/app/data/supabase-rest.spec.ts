import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Fetched } from './supabase-rest';
import { ChampionshipService } from './championship.service';
import { environment } from '../../environments/environment';

describe('reading the Supabase REST API', () => {
  let http: HttpTestingController;
  let service: ChampionshipService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    service = TestBed.inject(ChampionshipService);
  });

  afterEach(() => {
    http.verify();
  });

  it('sends the publishable key in the apikey header', () => {
    service.fetchCurrent().subscribe();
    const request = http.expectOne((candidate) => candidate.url.startsWith(`${environment.supabaseUrl}/rest/v1/`));
    expect(request.request.headers.get('apikey')).toBe(environment.supabasePublishableKey);
    request.flush([]);
  });

  it('only reads: every request is a GET', () => {
    service.fetchCurrent().subscribe();
    const request = http.expectOne(() => true);
    expect(request.request.method).toBe('GET');
    request.flush([]);
  });

  it('dates the data from the Date header of the response', () => {
    let received: Fetched<unknown> | undefined;
    service.fetchCurrent().subscribe((fetched) => (received = fetched));
    http.expectOne(() => true).flush([], { headers: { Date: 'Sat, 19 Dec 2026 21:00:00 GMT' } });
    expect(received?.fetchedAt.toISOString()).toBe('2026-12-19T21:00:00.000Z');
  });

  it('falls back to the current time when the response has no Date header', () => {
    const before = Date.now();
    let received: Fetched<unknown> | undefined;
    service.fetchCurrent().subscribe((fetched) => (received = fetched));
    http.expectOne(() => true).flush([]);
    expect(received?.fetchedAt.getTime()).toBeGreaterThanOrEqual(before);
  });

  it('reads an empty body as no rows', () => {
    let received: Fetched<unknown> | undefined;
    service.fetchCurrent().subscribe((fetched) => (received = fetched));
    http.expectOne(() => true).flush(null);
    expect(received?.data).toBeNull();
  });

  it('passes a network failure on to the caller', () => {
    let failure: unknown;
    service.fetchCurrent().subscribe({ error: (error: unknown) => (failure = error) });
    http.expectOne(() => true).error(new ProgressEvent('error'));
    expect(failure).toBeInstanceOf(HttpErrorResponse);
    expect((failure as HttpErrorResponse).status).toBe(0);
  });

  it('passes a server failure on to the caller', () => {
    let failure: unknown;
    service.fetchCurrent().subscribe({ error: (error: unknown) => (failure = error) });
    http.expectOne(() => true).flush({}, { status: 503, statusText: 'Service Unavailable' });
    expect((failure as HttpErrorResponse).status).toBe(503);
  });
});
