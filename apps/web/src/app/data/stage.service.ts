import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { isStageStatus, WEIGHT_TENTHS_PER_UNIT, type StageStatus } from '@copa-kart-metal/shared';
import { Tables } from '@copa-kart-metal/shared/src/database.types';
import { InvalidDataError } from './invalid-data-error';
import { Fetched, readTable } from './supabase-rest';
import { orderQueryOf } from './table-order';

export interface Stage {
  readonly id: number;
  readonly stageNumber: number;
  readonly title: string;
  readonly location: string | null;
  readonly startsAt: Date | null;
  readonly status: StageStatus;
  readonly weightTenths: number;
  readonly isFinal: boolean;
}

type StageRow = Pick<
  Tables<'stages'>,
  'id' | 'stage_number' | 'title' | 'location' | 'starts_at' | 'status' | 'weight' | 'is_final'
>;

@Injectable({ providedIn: 'root' })
export class StageService {
  private readonly http = inject(HttpClient);

  fetchByChampionship(championshipId: number): Observable<Fetched<Stage[]>> {
    return readTable<StageRow>(this.http, 'stages', {
      championship_id: `eq.${String(championshipId)}`,
      select: 'id,stage_number,title,location,starts_at,status,weight,is_final',
      order: orderQueryOf('stages'),
    }).pipe(map(({ data, fetchedAt }) => ({ data: data.map(toStage), fetchedAt })));
  }
}

function toStageStatus(row: StageRow): StageStatus {
  if (!isStageStatus(row.status)) {
    throw new InvalidDataError(`The stage ${String(row.id)} has an unknown status: ${row.status}`);
  }
  return row.status;
}

export function toStage(row: StageRow): Stage {
  return {
    id: row.id,
    stageNumber: row.stage_number,
    title: row.title,
    location: row.location,
    startsAt: row.starts_at === null ? null : new Date(row.starts_at),
    status: toStageStatus(row),
    weightTenths: Math.round(row.weight * WEIGHT_TENTHS_PER_UNIT),
    isFinal: row.is_final,
  };
}
