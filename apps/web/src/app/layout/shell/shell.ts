import { ChangeDetectionStrategy, Component, computed, DestroyRef, ElementRef, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
  RouterOutlet,
} from '@angular/router';
import { filter, map, take } from 'rxjs';
import { ChampionshipStore } from '../../state/championship-store';
import { AppHeader } from '../../ui/app-header/app-header';
import { BottomNav } from '../../ui/bottom-nav/bottom-nav';
import { InstallPrompt } from '../../ui/install-prompt/install-prompt';
import { OfflineBanner } from '../../ui/offline-banner/offline-banner';
import { UpdateBanner } from '../../ui/update-banner/update-banner';
import { ConnectivityService } from '../pwa/connectivity.service';
import { InstallService } from '../pwa/install.service';
import { UpdateService } from '../pwa/update.service';
import { PrefersReducedMotion } from '../splash/prefers-reduced-motion';
import { Splash } from '../splash/splash';
import { SplashTimer } from '../splash/splash-timer';
import { attachCardEntrance, attachCardTilt } from './card-motion';

@Component({
  selector: 'ckm-shell',
  imports: [AppHeader, BottomNav, InstallPrompt, OfflineBanner, RouterOutlet, Splash, UpdateBanner],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Shell {
  protected readonly connectivity = inject(ConnectivityService);
  protected readonly update = inject(UpdateService);
  protected readonly install = inject(InstallService);
  private readonly store = inject(ChampionshipStore);
  private readonly splashTimer = inject(SplashTimer);

  private readonly firstScreenLoaded = toSignal(
    inject(Router).events.pipe(
      filter(
        (event) =>
          event instanceof NavigationEnd || event instanceof NavigationCancel || event instanceof NavigationError,
      ),
      take(1),
      map(() => true),
    ),
    { initialValue: false },
  );

  private readonly firstDataSettled = toSignal(
    toObservable(this.store.state).pipe(
      filter((state) => state.status !== 'loading'),
      take(1),
      map(() => true),
    ),
    { initialValue: false },
  );

  protected readonly starting = computed(
    () => !this.firstScreenLoaded() || !this.firstDataSettled() || !this.splashTimer.minimumElapsed(),
  );
  protected readonly splashGone = signal(false);

  protected readonly headerContext = computed(() => {
    const state = this.store.state();
    if (state.status !== 'ready') {
      return null;
    }
    const lastFinished = this.store.lastFinishedStage();
    return lastFinished === null ? null : `Depois da Etapa ${String(lastFinished.stageNumber)}`;
  });

  protected readonly dataUpdatedAt = computed(() => {
    const state = this.store.state();
    return state.status === 'ready' ? state.updatedAt : null;
  });

  protected readonly copyMadeAt = computed(() => {
    const state = this.store.state();
    return state.status === 'ready' && state.source === 'copy' ? state.updatedAt : null;
  });

  constructor() {
    this.store.ensureLoaded();
    this.moveTheCards();
  }

  private moveTheCards(): void {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const reducedMotion = inject(PrefersReducedMotion);
    const isReducedMotion = (): boolean => reducedMotion.enabled;
    const stopTilt = attachCardTilt(host, isReducedMotion);
    const entrance = attachCardEntrance(host, () => isReducedMotion() || !this.splashGone());
    const navigation = inject(Router)
      .events.pipe(filter((event) => event instanceof NavigationStart))
      .subscribe(() => {
        entrance.restart();
      });
    inject(DestroyRef).onDestroy(() => {
      stopTilt();
      entrance.stop();
      navigation.unsubscribe();
    });
  }
}
