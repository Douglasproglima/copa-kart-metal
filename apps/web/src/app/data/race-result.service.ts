import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Tables } from '@copa-kart-metal/shared/src/database.types';
import { Fetched, readTable } from './supabase-rest';
import { orderQueryOf } from './table-order';

export interface RaceResult {
  readonly stageId: number;
  readonly driverId: number;
  readonly completed: boolean;
  readonly finishPosition: number | null;
  readonly pole: boolean;
  readonly fastestLap: boolean;
}

type RaceResultRow = Pick<
  Tables<'race_results'>,
  'stage_id' | 'driver_id' | 'completed' | 'finish_position' | 'pole' | 'fastest_lap'
>;

@Injectable({ providedIn: 'root' })
export class RaceResultService {
  private readonly http = inject(HttpClient);

  fetchByChampionship(championshipId: number): Observable<Fetched<RaceResult[]>> {
    return readTable<RaceResultRow>(this.http, 'race_results', {
      championship_id: `eq.${String(championshipId)}`,
      select: 'stage_id,driver_id,completed,finish_position,pole,fastest_lap',
      order: orderQueryOf('race_results'),
    }).pipe(map(({ data, fetchedAt }) => ({ data: data.map(toRaceResult), fetchedAt })));
  }
}

export function toRaceResult(row: RaceResultRow): RaceResult {
  return {
    stageId: row.stage_id,
    driverId: row.driver_id,
    completed: row.completed,
    finishPosition: row.finish_position,
    pole: row.pole,
    fastestLap: row.fastest_lap,
  };
}
