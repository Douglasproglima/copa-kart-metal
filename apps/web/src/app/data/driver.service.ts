import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Tables } from '@copa-kart-metal/shared/src/database.types';
import { Fetched, readTable } from './supabase-rest';

export interface Driver {
  readonly id: number;
  readonly nickname: string;
  readonly photoPath: string | null;
  readonly drawOrder: number | null;
}

type DriverRow = Pick<Tables<'drivers'>, 'id' | 'nickname' | 'photo_path' | 'draw_order'>;

@Injectable({ providedIn: 'root' })
export class DriverService {
  private readonly http = inject(HttpClient);

  fetchByChampionship(championshipId: number): Observable<Fetched<Driver[]>> {
    return readTable<DriverRow>(this.http, 'drivers', {
      championship_id: `eq.${String(championshipId)}`,
      select: 'id,nickname,photo_path,draw_order',
      order: 'id',
    }).pipe(map(({ data, fetchedAt }) => ({ data: data.map(toDriver), fetchedAt })));
  }
}

function toDriver(row: DriverRow): Driver {
  return { id: row.id, nickname: row.nickname, photoPath: row.photo_path, drawOrder: row.draw_order };
}
