import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Tables } from '@copa-kart-metal/shared/src/database.types';
import { InvalidDataError } from './invalid-data-error';
import { Fetched, readTable } from './supabase-rest';
import { orderQueryOf } from './table-order';

export interface StageEntry {
  readonly stageId: number;
  readonly driverId: number;
  readonly confirmed: boolean;
  readonly updatedAt: Date;
}

type StageEntryRow = Pick<Tables<'stage_entries'>, 'stage_id' | 'driver_id' | 'confirmed' | 'updated_at'>;

@Injectable({ providedIn: 'root' })
export class StageEntryService {
  private readonly http = inject(HttpClient);

  fetchByChampionship(championshipId: number): Observable<Fetched<StageEntry[]>> {
    return readTable<StageEntryRow>(this.http, 'stage_entries', {
      championship_id: `eq.${String(championshipId)}`,
      select: 'stage_id,driver_id,confirmed,updated_at',
      order: orderQueryOf('stage_entries'),
    }).pipe(map(({ data, fetchedAt }) => ({ data: data.map(toStageEntry), fetchedAt })));
  }
}

function toUpdatedAt(row: StageEntryRow): Date {
  const updatedAt = new Date(row.updated_at);
  if (Number.isNaN(updatedAt.getTime())) {
    throw new InvalidDataError(
      `The entry of the driver ${String(row.driver_id)} in the stage ${String(row.stage_id)} has an invalid date: ${row.updated_at}`,
    );
  }
  return updatedAt;
}

export function toStageEntry(row: StageEntryRow): StageEntry {
  return {
    stageId: row.stage_id,
    driverId: row.driver_id,
    confirmed: row.confirmed,
    updatedAt: toUpdatedAt(row),
  };
}
