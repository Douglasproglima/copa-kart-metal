import { inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { filter } from 'rxjs';
import { PAGE_RELOAD } from './page-reload';

@Injectable({ providedIn: 'root' })
export class UpdateService {
  private readonly serviceWorkerUpdate = inject(SwUpdate);
  private readonly reloadPage = inject(PAGE_RELOAD);
  private readonly readyState = signal(false);
  readonly updateReady = this.readyState.asReadonly();

  constructor() {
    if (!this.serviceWorkerUpdate.isEnabled) {
      return;
    }
    this.serviceWorkerUpdate.versionUpdates
      .pipe(
        filter((event): event is VersionReadyEvent => event.type === 'VERSION_READY'),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.readyState.set(true);
      });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        void this.serviceWorkerUpdate.checkForUpdate();
      }
    });
  }

  async apply(): Promise<void> {
    await this.serviceWorkerUpdate.activateUpdate();
    this.reloadPage();
  }
}
