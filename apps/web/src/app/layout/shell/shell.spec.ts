import { Component, computed, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { SwUpdate } from '@angular/service-worker';
import { ChampionshipSnapshot, ChampionshipState, ChampionshipStore, DataSource } from '../../state/championship-store';
import { PrefersReducedMotion } from '../splash/prefers-reduced-motion';
import { SplashTimer } from '../splash/splash-timer';
import { Shell } from './shell';

@Component({ template: '<h1>Tela</h1>' })
class Screen {}

const stage = (
  stageNumber: number,
  status: 'upcoming' | 'finished' | 'cancelled',
): ChampionshipSnapshot['stages'][number] => ({
  id: stageNumber,
  stageNumber,
  title: `Etapa ${String(stageNumber)}`,
  location: null,
  startsAt: null,
  status,
  weightTenths: 10,
  isFinal: false,
});

const ready = (
  stages: ChampionshipSnapshot['stages'],
  updatedAt = new Date(),
  source: DataSource = 'supabase',
): ChampionshipState => ({
  status: 'ready',
  source,
  updatedAt,
  snapshot: { championship: { id: 1, name: 'Copa' }, stages, drivers: [], results: [], entries: [] },
});

describe('Shell', () => {
  const state = signal<ChampionshipState>({ status: 'loading' });
  const ensureLoaded = vi.fn();
  const lastFinishedStage = computed(() => {
    const current = state();
    return current.status === 'ready'
      ? (current.snapshot.stages
          .filter((stage) => stage.status === 'finished')
          .sort((a, b) => b.stageNumber - a.stageNumber)
          .at(0) ?? null)
      : null;
  });
  let fixture: ComponentFixture<Shell>;
  const element = () => fixture.nativeElement as HTMLElement;
  const text = () => element().textContent.replace(/\s+/g, ' ');

  beforeEach(async () => {
    state.set({ status: 'loading' });
    ensureLoaded.mockClear();
    await TestBed.configureTestingModule({
      imports: [Shell],
      providers: [
        provideRouter([{ path: 'inicio', component: Screen }]),
        { provide: SwUpdate, useValue: { isEnabled: false } },
        { provide: PrefersReducedMotion, useValue: { enabled: true } },
        { provide: SplashTimer, useValue: { minimumElapsed: signal(true).asReadonly() } },
        { provide: ChampionshipStore, useValue: { state: state.asReadonly(), lastFinishedStage, ensureLoaded } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(Shell);
    await fixture.whenStable();
  });

  async function openFirstScreen(): Promise<void> {
    await TestBed.inject(Router).navigateByUrl('/inicio');
    await fixture.whenStable();
  }

  it('asks for the championship when it starts', () => {
    expect(ensureLoaded).toHaveBeenCalledOnce();
  });

  it('keeps the splash until the first screen is ready AND the first data has arrived', async () => {
    await openFirstScreen();
    expect(element().querySelector('ckm-splash')).not.toBeNull();
    state.set(ready([]));
    await fixture.whenStable();
    expect(element().querySelector('ckm-splash')).toBeNull();
    expect(element().querySelector('main h1')?.textContent).toBe('Tela');
    expect(element().querySelector('ckm-bottom-nav')).not.toBeNull();
  });

  it('keeps the splash until the first screen is ready even when the data came first', async () => {
    state.set(ready([]));
    await fixture.whenStable();
    expect(element().querySelector('ckm-splash')).not.toBeNull();
    await openFirstScreen();
    expect(element().querySelector('ckm-splash')).toBeNull();
  });

  it('leaves the splash when the first load fails, so the screen can show the error', async () => {
    await openFirstScreen();
    state.set({ status: 'error', error: 'paused' });
    await fixture.whenStable();
    expect(element().querySelector('ckm-splash')).toBeNull();
  });

  it('does not bring the splash back when the pilot retries', async () => {
    await openFirstScreen();
    state.set({ status: 'error', error: 'network' });
    await fixture.whenStable();
    state.set({ status: 'loading' });
    await fixture.whenStable();
    expect(element().querySelector('ckm-splash')).toBeNull();
  });

  it('tells in the header after which stage the standings are, ignoring upcoming and cancelled stages', async () => {
    await openFirstScreen();
    state.set(ready([stage(1, 'finished'), stage(3, 'finished'), stage(2, 'cancelled'), stage(4, 'upcoming')]));
    await fixture.whenStable();
    expect(element().querySelector('.header__context')?.textContent).toContain('Depois da Etapa 3');
  });

  it('leaves the header context empty while no stage is finished', async () => {
    await openFirstScreen();
    state.set(ready([stage(1, 'upcoming')]));
    await fixture.whenStable();
    expect(element().querySelector('.header__context')).toBeNull();
  });

  it('shows the offline banner with the time of the data while the browser is offline', async () => {
    await openFirstScreen();
    state.set(ready([], new Date('2026-12-20T00:30:00Z')));
    window.dispatchEvent(new Event('offline'));
    await fixture.whenStable();
    expect(text()).toContain('Sem internet. Você está vendo os dados de');
    expect(text()).toContain('21:30');
    window.dispatchEvent(new Event('online'));
    await fixture.whenStable();
    expect(element().querySelector('ckm-offline-banner')).toBeNull();
  });

  it('shows the copy notice, with the time of the copy, instead of the offline banner, and even online', async () => {
    await openFirstScreen();
    state.set(ready([], new Date('2026-12-19T12:00:00Z'), 'copy'));
    await fixture.whenStable();
    expect(text()).toContain(
      'Mostrando os dados de 19/12 às 09:00. Os mais novos aparecem assim que o sistema voltar.',
    );
    expect(text()).not.toContain('Sem internet');
    window.dispatchEvent(new Event('offline'));
    await fixture.whenStable();
    expect(element().querySelectorAll('ckm-offline-banner')).toHaveLength(1);
    expect(text()).not.toContain('Sem internet');
    window.dispatchEvent(new Event('online'));
  });

  it('shows no notice about the data when they come from the database and the browser is online', async () => {
    await openFirstScreen();
    state.set(ready([]));
    await fixture.whenStable();
    expect(element().querySelector('ckm-offline-banner')).toBeNull();
  });
});

describe('Shell, the splash with motion', () => {
  const state = signal<ChampionshipState>({ status: 'loading' });
  const minimumElapsed = signal(false);
  let fixture: ComponentFixture<Shell>;
  const element = () => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    state.set({ status: 'loading' });
    minimumElapsed.set(false);
    await TestBed.configureTestingModule({
      imports: [Shell],
      providers: [
        provideRouter([{ path: 'inicio', component: Screen }]),
        { provide: SwUpdate, useValue: { isEnabled: false } },
        { provide: PrefersReducedMotion, useValue: { enabled: false } },
        { provide: SplashTimer, useValue: { minimumElapsed: minimumElapsed.asReadonly() } },
        {
          provide: ChampionshipStore,
          useValue: { state: state.asReadonly(), lastFinishedStage: signal(null), ensureLoaded: vi.fn() },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(Shell);
    await fixture.whenStable();
    await TestBed.inject(Router).navigateByUrl('/inicio');
    await fixture.whenStable();
  });

  const leaving = () => element().querySelector('.splash--leaving') !== null;

  it('keeps the splash up while the minimum time has not passed, even with the screen and the data ready', async () => {
    state.set(ready([]));
    await fixture.whenStable();
    expect(element().querySelector('ckm-splash')).not.toBeNull();
    expect(leaving()).toBe(false);
  });

  it('keeps the splash up past the minimum time while the data has not arrived', async () => {
    minimumElapsed.set(true);
    await fixture.whenStable();
    expect(leaving()).toBe(false);
    state.set(ready([]));
    await fixture.whenStable();
    expect(leaving()).toBe(true);
  });

  it('fades the splash out when everything is ready, and removes it when the fade ends', async () => {
    state.set(ready([]));
    minimumElapsed.set(true);
    await fixture.whenStable();
    expect(leaving()).toBe(true);
    expect(element().querySelector('ckm-splash')).not.toBeNull();
    const splash = element().querySelector('.splash');
    splash?.dispatchEvent(Object.assign(new Event('transitionend'), { propertyName: 'opacity' }));
    await fixture.whenStable();
    expect(element().querySelector('ckm-splash')).toBeNull();
  });
});
