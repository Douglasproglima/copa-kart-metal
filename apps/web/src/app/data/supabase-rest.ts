import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Fetched<Data> {
  readonly data: Data;
  readonly fetchedAt: Date;
}

export function readTable<Row>(
  http: HttpClient,
  table: string,
  query: Readonly<Record<string, string>>,
): Observable<Fetched<Row[]>> {
  return http
    .get<Row[]>(`${environment.supabaseUrl}/rest/v1/${table}`, {
      params: query,
      headers: { apikey: environment.supabasePublishableKey },
      observe: 'response',
    })
    .pipe(
      map((response) => ({
        data: response.body ?? [],
        fetchedAt: responseDate(response.headers.get('Date')),
      })),
    );
}

function responseDate(dateHeader: string | null): Date {
  return dateHeader === null ? new Date() : new Date(dateHeader);
}
