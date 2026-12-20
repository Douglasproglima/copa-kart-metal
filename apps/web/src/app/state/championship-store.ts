import { HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { computeStandings, type Standings, type StandingsInput } from '@copa-kart-metal/shared';
import { catchError, forkJoin, map, Observable, of, Subscription, switchMap, throwError } from 'rxjs';
import { ChampionshipCopyService } from '../data/championship-copy.service';
import { Championship, ChampionshipService } from '../data/championship.service';
import { DriverService } from '../data/driver.service';
import { RaceResultService } from '../data/race-result.service';
import { StageEntry, StageEntryService } from '../data/stage-entry.service';
import { Stage, StageService } from '../data/stage.service';
import { toStandingsInput, type ChampionshipData } from './standings-input';

export interface ChampionshipSnapshot extends ChampionshipData {
  readonly championship: Championship | null;
  readonly entries: readonly StageEntry[];
}

export type LoadError = 'network' | 'paused' | 'server';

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

const PROJECT_PAUSED_STATUS = 540;
const UNREACHABLE_STATUS = 0;

function toLoadError(error: unknown): LoadError {
  if (!(error instanceof HttpErrorResponse)) {
    return 'server';
  }
  if (error.status === UNREACHABLE_STATUS) {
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
  private loading: Subscription | undefined;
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

  readonly nextStage = computed<Stage | null>(() => {
    const state = this.currentState();
    if (state.status !== 'ready') {
      return null;
    }
    return state.snapshot.stages.find((stage) => stage.status === 'upcoming' && stage.startsAt !== null) ?? null;
  });

  ensureLoaded(): void {
    if (!this.started) {
      this.load();
    }
  }

  load(): void {
    this.started = true;
    this.loading?.unsubscribe();
    this.currentState.set(LOADING);
    this.loading = this.fetchSnapshot()
      .pipe(catchError((error: unknown) => this.readTheCopy(error)))
      .subscribe({
        next: ({ snapshot, updatedAt, source }) => {
          this.currentState.set({ status: 'ready', snapshot, updatedAt, source });
        },
        error: (error: unknown) => {
          this.currentState.set({ status: 'error', error: toLoadError(error) });
        },
      });
  }

  private readTheCopy(databaseError: unknown): Observable<LoadedSnapshot> {
    return this.copy.fetch().pipe(
      map(({ generatedAt, ...data }) => ({ snapshot: data, updatedAt: generatedAt, source: 'copy' as const })),
      catchError(() => throwError(() => databaseError)),
    );
  }

  private fetchSnapshot(): Observable<LoadedSnapshot> {
    return this.championships.fetchCurrent().pipe(
      switchMap((current) => {
        const championship = current.data;
        if (championship === null) {
          return of({
            snapshot: { championship, stages: [], drivers: [], results: [], entries: [] },
            updatedAt: current.fetchedAt,
            source: 'supabase' as const,
          });
        }
        return forkJoin({
          stages: this.stages.fetchByChampionship(championship.id),
          drivers: this.drivers.fetchByChampionship(championship.id),
          results: this.results.fetchByChampionship(championship.id),
          entries: this.entries.fetchByChampionship(championship.id).pipe(catchError(() => of(null))),
        }).pipe(
          map(({ stages, drivers, results, entries }) => ({
            snapshot: {
              championship,
              stages: stages.data,
              drivers: drivers.data,
              results: results.data,
              entries: entries?.data ?? [],
            },
            updatedAt: oldest(
              [current, stages, drivers, results, entries].flatMap((fetched) => fetched?.fetchedAt ?? []),
            ),
            source: 'supabase' as const,
          })),
        );
      }),
    );
  }
}
