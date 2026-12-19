import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Tables } from '@copa-kart-metal/shared/src/database.types';
import { Fetched, readTable } from './supabase-rest';

export type Championship = Pick<Tables<'championships'>, 'id' | 'name'>;

@Injectable({ providedIn: 'root' })
export class ChampionshipService {
  private readonly http = inject(HttpClient);

  fetchCurrent(): Observable<Fetched<Championship | null>> {
    return readTable<Championship>(this.http, 'championships', {
      is_current: 'eq.true',
      select: 'id,name',
      limit: '1',
    }).pipe(map(({ data, fetchedAt }) => ({ data: data.at(0) ?? null, fetchedAt })));
  }
}
