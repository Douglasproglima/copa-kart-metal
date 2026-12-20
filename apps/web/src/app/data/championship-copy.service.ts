import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Tables } from '@copa-kart-metal/shared/src/database.types';
import { environment } from '../../environments/environment';
import { Championship } from './championship.service';
import { emptyChampionshipData } from './empty-championship-data';
import { InvalidDataError } from './invalid-data-error';
import { Driver, DriverRow, toDriver } from './driver.service';
import { RaceResult, toRaceResult } from './race-result.service';
import { StageEntry, toStageEntry } from './stage-entry.service';
import { Stage, toStage } from './stage.service';

export interface ChampionshipCopy {
  readonly generatedAt: Date;
  readonly championship: Championship | null;
  readonly stages: Stage[];
  readonly drivers: Driver[];
  readonly results: RaceResult[];
  readonly entries: StageEntry[];
}

type CopyDriverRow = Omit<DriverRow, 'first_name'> &
  Partial<Pick<DriverRow, 'first_name'>> & { championship_id: number };

interface CopyFile {
  readonly generatedAt: string;
  readonly championships: readonly Tables<'championships'>[];
  readonly drivers: readonly CopyDriverRow[];
  readonly stages: readonly Tables<'stages'>[];
  readonly race_results: readonly Tables<'race_results'>[];
  readonly stage_entries: readonly Tables<'stage_entries'>[];
}

const REQUIRED_TABLES = ['championships', 'drivers', 'stages', 'race_results'] as const;

function isTableList(value: unknown): value is readonly unknown[] {
  return Array.isArray(value);
}

function parseCopyFile(body: unknown): CopyFile {
  if (typeof body !== 'object' || body === null) {
    throw new InvalidDataError('The copy of the data is not an object');
  }
  const file = body as Record<string, unknown>;
  if (typeof file['generatedAt'] !== 'string' || Number.isNaN(new Date(file['generatedAt']).getTime())) {
    throw new InvalidDataError('The copy of the data has no valid generatedAt');
  }
  const missing = REQUIRED_TABLES.filter((table) => !isTableList(file[table]));
  if (missing.length > 0) {
    throw new InvalidDataError(`The copy of the data has no list for ${missing.join(', ')}`);
  }
  return { ...file, stage_entries: isTableList(file['stage_entries']) ? file['stage_entries'] : [] } as CopyFile;
}

function inChampionship<Row extends { championship_id: number }>(rows: readonly Row[], championshipId: number): Row[] {
  return rows.filter((row) => row.championship_id === championshipId);
}

function toChampionshipCopy(file: CopyFile): ChampionshipCopy {
  const generatedAt = new Date(file.generatedAt);
  const current = file.championships.find((championship) => championship.is_current);
  if (current === undefined) {
    return { generatedAt, ...emptyChampionshipData(null) };
  }
  const byStageThenDriver = (
    first: { stage_id: number; driver_id: number },
    second: { stage_id: number; driver_id: number },
  ): number => first.stage_id - second.stage_id || first.driver_id - second.driver_id;
  return {
    generatedAt,
    championship: { id: current.id, name: current.name },
    stages: inChampionship(file.stages, current.id)
      .sort((first, second) => first.stage_number - second.stage_number)
      .map(toStage),
    drivers: inChampionship(file.drivers, current.id)
      .sort((first, second) => first.id - second.id)
      .map((row) => toDriver({ ...row, first_name: row.first_name ?? null })),
    results: inChampionship(file.race_results, current.id).sort(byStageThenDriver).map(toRaceResult),
    entries: inChampionship(file.stage_entries, current.id).sort(byStageThenDriver).map(toStageEntry),
  };
}

@Injectable({ providedIn: 'root' })
export class ChampionshipCopyService {
  private readonly http = inject(HttpClient);

  fetch(): Observable<ChampionshipCopy> {
    return this.http.get<unknown>(environment.snapshotUrl).pipe(map((body) => toChampionshipCopy(parseCopyFile(body))));
  }
}
