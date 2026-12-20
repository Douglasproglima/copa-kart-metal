import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { driverName, type DriverNameParts } from '@copa-kart-metal/shared';
import { Tables } from '@copa-kart-metal/shared/src/database.types';
import { InvalidDataError } from './invalid-data-error';
import { Fetched, readTable } from './supabase-rest';
import { orderQueryOf } from './table-order';

export interface Driver {
  readonly id: number;
  readonly name: string;
  readonly drawOrder: number | null;
}

export type DriverRow = Pick<Tables<'drivers'>, 'id' | 'nickname' | 'first_name' | 'draw_order'>;

@Injectable({ providedIn: 'root' })
export class DriverService {
  private readonly http = inject(HttpClient);

  fetchByChampionship(championshipId: number): Observable<Fetched<Driver[]>> {
    return readTable<DriverRow>(this.http, 'drivers', {
      championship_id: `eq.${String(championshipId)}`,
      select: 'id,nickname,first_name,draw_order',
      order: orderQueryOf('drivers'),
    }).pipe(map(({ data, fetchedAt }) => ({ data: data.map(toDriver), fetchedAt })));
  }
}

function toNameParts({ nickname, first_name: firstName }: DriverRow): DriverNameParts {
  if (nickname !== null) {
    return { nickname, firstName };
  }
  if (firstName !== null) {
    return { nickname, firstName };
  }
  throw new InvalidDataError('The driver has neither a nickname nor a first name');
}

export function toDriver(row: DriverRow): Driver {
  return {
    id: row.id,
    name: driverName(toNameParts(row)),
    drawOrder: row.draw_order,
  };
}
