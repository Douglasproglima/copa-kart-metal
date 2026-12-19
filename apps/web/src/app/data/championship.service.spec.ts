import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ChampionshipService } from './championship.service';
import { environment } from '../../environments/environment';

describe('ChampionshipService', () => {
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

  it('asks only for the current championship, with the apikey', () => {
    service.fetchCurrent().subscribe();
    const request = http.expectOne(
      `${environment.supabaseUrl}/rest/v1/championships?is_current=eq.true&select=id,name&limit=1`,
    );
    expect(request.request.headers.get('apikey')).toBe(environment.supabasePublishableKey);
    request.flush([]);
  });

  it('returns the current championship', () => {
    let name: string | undefined;
    service.fetchCurrent().subscribe((fetched) => (name = fetched.data?.name));
    http.expectOne(() => true).flush([{ id: 2, name: 'Copa Exemplo 2027' }]);
    expect(name).toBe('Copa Exemplo 2027');
  });

  it('returns null when no championship is current', () => {
    let data: unknown = 'not received';
    service.fetchCurrent().subscribe((fetched) => (data = fetched.data));
    http.expectOne(() => true).flush([]);
    expect(data).toBeNull();
  });
});
