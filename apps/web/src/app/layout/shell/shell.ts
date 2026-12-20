import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { NavigationCancel, NavigationEnd, NavigationError, Router, RouterOutlet } from '@angular/router';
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
import { Splash } from '../splash/splash';
import { SplashTimer } from '../splash/splash-timer';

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
    const finishedNumbers = state.snapshot.stages
      .filter((stage) => stage.status === 'finished')
      .map((stage) => stage.stageNumber);
    return finishedNumbers.length === 0 ? null : `Depois da Etapa ${String(Math.max(...finishedNumbers))}`;
  });

  protected readonly dataMoment = computed(() => {
    const state = this.store.state();
    return state.status === 'ready' ? state.updatedAt : null;
  });

  protected readonly copyMoment = computed(() => {
    const state = this.store.state();
    return state.status === 'ready' && state.source === 'copy' ? state.updatedAt : null;
  });

  constructor() {
    this.store.ensureLoaded();
  }
}
