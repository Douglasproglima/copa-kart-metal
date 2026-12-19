import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationCancel, NavigationEnd, NavigationError, Router, RouterOutlet } from '@angular/router';
import { filter, map, take } from 'rxjs';
import { AppHeader } from '../../ui/app-header/app-header';
import { BottomNav } from '../../ui/bottom-nav/bottom-nav';
import { InstallPrompt } from '../../ui/install-prompt/install-prompt';
import { OfflineBanner } from '../../ui/offline-banner/offline-banner';
import { UpdateBanner } from '../../ui/update-banner/update-banner';
import { ConnectivityService } from '../pwa/connectivity.service';
import { InstallService } from '../pwa/install.service';
import { UpdateService } from '../pwa/update.service';
import { Splash } from '../splash/splash';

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
  protected readonly starting = toSignal(
    inject(Router).events.pipe(
      filter(
        (event) =>
          event instanceof NavigationEnd || event instanceof NavigationCancel || event instanceof NavigationError,
      ),
      take(1),
      map(() => false),
    ),
    { initialValue: true },
  );
}
