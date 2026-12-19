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
      `${environment.supabaseUrl}/rest/v1/drivers?championship_id=eq.2&select=id,nickname,photo_path,draw_order&order=id`,
    );
    expect(request.request.headers.get('apikey')).toBe(environment.supabasePublishableKey);
    request.flush([]);
  });

  it('converts the rows to drivers', () => {
    let drivers: Driver[] = [];
    service.fetchByChampionship(2).subscribe((fetched) => (drivers = fetched.data));
    http
      .expectOne(() => true)
      .flush([
        { id: 10, nickname: 'Piloto 01', photo_path: null, draw_order: 1 },
        { id: 11, nickname: 'Piloto 02', photo_path: 'piloto-02.webp', draw_order: null },
      ]);
    expect(drivers).toEqual([
      { id: 10, nickname: 'Piloto 01', photoPath: null, drawOrder: 1 },
      { id: 11, nickname: 'Piloto 02', photoPath: 'piloto-02.webp', drawOrder: null },
    ]);
  });

  it('returns no drivers for a championship without drivers', () => {
    let drivers: Driver[] | undefined;
    service.fetchByChampionship(2).subscribe((fetched) => (drivers = fetched.data));
    http.expectOne(() => true).flush([]);
    expect(drivers).toEqual([]);
  });
});
