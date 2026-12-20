import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Tables } from '@copa-kart-metal/shared/src/database.types';
import { Fetched, readTable } from './supabase-rest';

export type StageStatus = 'upcoming' | 'finished' | 'cancelled';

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

const WEIGHT_STEPS_PER_UNIT = 10;

@Injectable({ providedIn: 'root' })
export class StageService {
  private readonly http = inject(HttpClient);

  fetchByChampionship(championshipId: number): Observable<Fetched<Stage[]>> {
    return readTable<StageRow>(this.http, 'stages', {
      championship_id: `eq.${String(championshipId)}`,
      select: 'id,stage_number,title,location,starts_at,status,weight,is_final',
      order: 'stage_number',
    }).pipe(map(({ data, fetchedAt }) => ({ data: data.map(toStage), fetchedAt })));
  }
}

export function toStage(row: StageRow): Stage {
  return {
    id: row.id,
    stageNumber: row.stage_number,
    title: row.title,
    location: row.location,
    startsAt: row.starts_at === null ? null : new Date(row.starts_at),
    status: row.status as StageStatus,
    weightTenths: Math.round(row.weight * WEIGHT_STEPS_PER_UNIT),
    isFinal: row.is_final,
  };
}
