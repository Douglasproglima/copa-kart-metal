import { HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import {
  computeStandings,
  lastFinishedStage,
  pickFeaturedStage,
  standingsWithChange,
  type LoadError,
  type Standings,
  type StandingsInput,
} from '@copa-kart-metal/shared';
import { catchError, forkJoin, map, Observable, of, Subscription, switchMap, throwError } from 'rxjs';
import { ChampionshipCopyService } from '../data/championship-copy.service';
import { Championship, ChampionshipService } from '../data/championship.service';
import { ChampionshipSnapshot, emptySnapshot } from '../data/championship-snapshot';
import { Driver, DriverService } from '../data/driver.service';
import { RaceResult, RaceResultService } from '../data/race-result.service';
import { StageEntry, StageEntryService } from '../data/stage-entry.service';
import { Stage, StageService } from '../data/stage.service';
import { InvalidDataError } from '../data/invalid-data-error';
import type { Fetched } from '../data/supabase-rest';
import { toStandingsInput } from './standings-input';

export type { ChampionshipSnapshot, LoadError };

export type ChampionshipState =
  | { readonly status: 'loading' }
  | { readonly status: 'error'; readonly error: LoadError }
  | {
      readonly status: 'ready';
      readonly snapshot: ChampionshipSnapshot;
      readonly updatedAt: Date;
      readonly source: DataSource;
    };

export type DataSource = 'supabase' | 'copy';

interface LoadedSnapshot {
  readonly snapshot: ChampionshipSnapshot;
  readonly updatedAt: Date;
  readonly source: DataSource;
}

const LOADING: ChampionshipState = { status: 'loading' };

function oldest(dates: readonly Date[]): Date {
  return new Date(Math.min(...dates.map((date) => date.getTime())));
}

interface FetchedLists {
  readonly stages: Fetched<Stage[]>;
  readonly drivers: Fetched<Driver[]>;
  readonly results: Fetched<RaceResult[]>;
  readonly entries: Fetched<StageEntry[]> | null;
}

function snapshotWithoutChampionship(fetchedAt: Date): LoadedSnapshot {
  return {
    snapshot: emptySnapshot(null),
    updatedAt: fetchedAt,
    source: 'supabase',
  };
}

function snapshotOf(
  championship: Championship,
  championshipFetchedAt: Date,
  { stages, drivers, results, entries }: FetchedLists,
): LoadedSnapshot {
  const fetchedAt = [stages, drivers, results, entries].flatMap((fetched) => fetched?.fetchedAt ?? []);
  return {
    snapshot: {
      championship,
      stages: stages.data,
      drivers: drivers.data,
      results: results.data,
      entries: entries?.data ?? [],
    },
    updatedAt: oldest([championshipFetchedAt, ...fetchedAt]),
    source: 'supabase',
  };
}

function swallowOnlyHttpErrors(error: unknown): Observable<null> {
  return error instanceof HttpErrorResponse ? of(null) : throwError(() => error);
}

function reportCause(error: unknown): void {
  console.error('The championship data could not be loaded:', error);
}

const PROJECT_PAUSED_STATUS = 540;
const UNREACHABLE_STATUS = 0;

function isBrowserOffline(): boolean {
  return !navigator.onLine;
}

function toLoadError(error: unknown): LoadError {
  if (error instanceof InvalidDataError) {
    return 'invalid-data';
  }
  if (!(error instanceof HttpErrorResponse)) {
    return 'server';
  }
  if (error.status === UNREACHABLE_STATUS || isBrowserOffline()) {
    return 'network';
  }
  return error.status === PROJECT_PAUSED_STATUS ? 'paused' : 'server';
}

@Injectable({ providedIn: 'root' })
export class ChampionshipStore {
  private readonly championships = inject(ChampionshipService);
  private readonly drivers = inject(DriverService);
  private readonly stages = inject(StageService);
  private readonly results = inject(RaceResultService);
  private readonly entries = inject(StageEntryService);
  private readonly copy = inject(ChampionshipCopyService);

  private readonly currentState = signal<ChampionshipState>(LOADING);
  private loadSubscription: Subscription | undefined;
  private started = false;

  readonly state = this.currentState.asReadonly();

  readonly standingsInput = computed<StandingsInput | null>(() => {
    const state = this.currentState();
    if (state.status !== 'ready' || state.snapshot.championship === null) {
      return null;
    }
    return toStandingsInput(state.snapshot);
  });

  readonly standings = computed<Standings | null>(() => {
    const input = this.standingsInput();
    return input === null ? null : computeStandings(input);
  });

  private readonly snapshotStages = computed<readonly Stage[]>(() => {
    const state = this.currentState();
    return state.status === 'ready' ? state.snapshot.stages : [];
  });

  readonly featuredStage = computed(() => pickFeaturedStage(this.snapshotStages()));

  readonly nextStage = computed<Stage | null>(() => {
    const featured = this.featuredStage();
    return featured?.isNext ? featured.stage : null;
  });

  readonly standingsWithChange = computed(() => {
    const input = this.standingsInput();
    const current = this.standings();
    return input === null || current === null || this.lastFinishedStage() === null
      ? null
      : standingsWithChange(input, current);
  });

  readonly lastFinishedStage = computed<Stage | null>(
    () =>
      lastFinishedStage(
        this.snapshotStages().map((stage) => ({ number: stage.stageNumber, status: stage.status, stage })),
      )?.stage ?? null,
  );

  ensureLoaded(): void {
    if (!this.started) {
      this.load();
    }
  }

  load(): void {
    this.started = true;
    this.loadSubscription?.unsubscribe();
    this.currentState.set(LOADING);
    this.loadSubscription = this.fetchSnapshot()
      .pipe(catchError((error: unknown) => this.readTheCopy(error)))
      .subscribe({
        next: ({ snapshot, updatedAt, source }) => {
          this.currentState.set({ status: 'ready', snapshot, updatedAt, source });
        },
        error: (error: unknown) => {
          reportCause(error);
          this.currentState.set({ status: 'error', error: toLoadError(error) });
        },
      });
  }

  private readTheCopy(databaseError: unknown): Observable<LoadedSnapshot> {
    return this.copy.fetch().pipe(
      map(({ generatedAt, ...data }) => ({ snapshot: data, updatedAt: generatedAt, source: 'copy' as const })),
      catchError((copyError: unknown) => {
        reportCause(copyError);
        return throwError(() => databaseError);
      }),
    );
  }

  private fetchSnapshot(): Observable<LoadedSnapshot> {
    return this.championships
      .fetchCurrent()
      .pipe(
        switchMap(({ data: championship, fetchedAt }) =>
          championship === null
            ? of(snapshotWithoutChampionship(fetchedAt))
            : this.fetchChampionshipData(championship, fetchedAt),
        ),
      );
  }

  private fetchChampionshipData(championship: Championship, fetchedAt: Date): Observable<LoadedSnapshot> {
    return forkJoin({
      stages: this.stages.fetchByChampionship(championship.id),
      drivers: this.drivers.fetchByChampionship(championship.id),
      results: this.results.fetchByChampionship(championship.id),
      entries: this.entries.fetchByChampionship(championship.id).pipe(catchError(swallowOnlyHttpErrors)),
    }).pipe(map((fetched) => snapshotOf(championship, fetchedAt, fetched)));
  }
}
