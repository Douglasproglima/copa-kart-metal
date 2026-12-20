import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Tables } from '@copa-kart-metal/shared/src/database.types';
import { environment } from '../../environments/environment';
import { ChampionshipSnapshot, emptySnapshot } from './championship-snapshot';
import { InvalidDataError } from './invalid-data-error';
import { DriverRow, toDriver } from './driver.service';
import { toRaceResult } from './race-result.service';
import { toStageEntry } from './stage-entry.service';
import { toStage } from './stage.service';
import { sortedForTable } from './table-order';

export interface ChampionshipCopy extends ChampionshipSnapshot {
  readonly generatedAt: Date;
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
    return { generatedAt, ...emptySnapshot(null) };
  }
  return {
    generatedAt,
    championship: { id: current.id, name: current.name },
    stages: sortedForTable('stages', inChampionship(file.stages, current.id)).map(toStage),
    drivers: sortedForTable('drivers', inChampionship(file.drivers, current.id)).map((row) =>
      toDriver({ ...row, first_name: row.first_name ?? null }),
    ),
    results: sortedForTable('race_results', inChampionship(file.race_results, current.id)).map(toRaceResult),
    entries: sortedForTable('stage_entries', inChampionship(file.stage_entries, current.id)).map(toStageEntry),
  };
}

@Injectable({ providedIn: 'root' })
export class ChampionshipCopyService {
  private readonly http = inject(HttpClient);

  fetch(): Observable<ChampionshipCopy> {
    return this.http.get<unknown>(environment.copyUrl).pipe(map((body) => toChampionshipCopy(parseCopyFile(body))));
  }
}
