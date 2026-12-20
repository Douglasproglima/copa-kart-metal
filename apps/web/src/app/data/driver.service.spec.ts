import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Driver, DriverService } from './driver.service';
import { environment } from '../../environments/environment';

describe('DriverService', () => {
  let http: HttpTestingController;
  let service: DriverService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    service = TestBed.inject(DriverService);
  });

  afterEach(() => {
    http.verify();
  });

  it('asks for the drivers of the championship, with the apikey', () => {
    service.fetchByChampionship(2).subscribe();
    const request = http.expectOne(
      `${environment.supabaseUrl}/rest/v1/drivers?championship_id=eq.2&select=id,nickname,first_name,photo_path,draw_order&order=id`,
    );
    expect(request.request.headers.get('apikey')).toBe(environment.supabasePublishableKey);
    request.flush([]);
  });

  it('converts the rows to drivers, writing each name the way the screens show it', () => {
    let drivers: Driver[] = [];
    service.fetchByChampionship(2).subscribe((fetched) => (drivers = fetched.data));
    http
      .expectOne(() => true)
      .flush([
        { id: 10, nickname: 'Gordinho', first_name: 'Carlos', photo_path: null, draw_order: 1 },
        { id: 11, nickname: 'Trovão', first_name: null, photo_path: 'trovao.webp', draw_order: null },
        { id: 12, nickname: null, first_name: 'Ana Paula', photo_path: null, draw_order: null },
      ]);
    expect(drivers).toEqual([
      { id: 10, name: 'Gordinho (Carlos)', photoPath: null, drawOrder: 1 },
      { id: 11, name: 'Trovão', photoPath: 'trovao.webp', drawOrder: null },
      { id: 12, name: 'Ana Paula', photoPath: null, drawOrder: null },
    ]);
  });

  it('fails when a row has neither a nickname nor a first name, which the database does not allow', () => {
    let failure: unknown;
    service.fetchByChampionship(2).subscribe({ error: (error: unknown) => (failure = error) });
    http
      .expectOne(() => true)
      .flush([{ id: 10, nickname: null, first_name: null, photo_path: null, draw_order: null }]);
    expect(failure).toBeInstanceOf(Error);
  });

  it('returns no drivers for a championship without drivers', () => {
    let drivers: Driver[] | undefined;
    service.fetchByChampionship(2).subscribe((fetched) => (drivers = fetched.data));
    http.expectOne(() => true).flush([]);
    expect(drivers).toEqual([]);
  });
});
