import { computed, Injectable, signal } from '@angular/core';
import { InstallPlatform } from '../../ui/install-prompt/install-prompt';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
}

const STANDALONE_DISPLAY_MODE = '(display-mode: standalone)';
const IOS_DEVICE = /iPhone|iPad|iPod/;
const IOS_BROWSER_OTHER_THAN_SAFARI = /CriOS|FxiOS|EdgiOS|OPiOS/;

export function isIosSafari(userAgent: string): boolean {
  return IOS_DEVICE.test(userAgent) && userAgent.includes('Safari') && !IOS_BROWSER_OTHER_THAN_SAFARI.test(userAgent);
}

export function installPlatformFor(
  userAgent: string,
  alreadyInstalled: boolean,
  hasInstallEvent: boolean,
): InstallPlatform | null {
  if (alreadyInstalled) {
    return null;
  }
  if (hasInstallEvent) {
    return 'android';
  }
  return isIosSafari(userAgent) ? 'ios' : null;
}

function runsInstalled(): boolean {
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return iosStandalone || window.matchMedia(STANDALONE_DISPLAY_MODE).matches;
}

@Injectable({ providedIn: 'root' })
export class InstallService {
  private readonly installEvent = signal<BeforeInstallPromptEvent | null>(null);
  private readonly dismissed = signal(false);

  readonly platform = computed(() =>
    this.dismissed() ? null : installPlatformFor(navigator.userAgent, runsInstalled(), this.installEvent() !== null),
  );

  constructor() {
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      this.installEvent.set(event as BeforeInstallPromptEvent);
    });
    window.addEventListener('appinstalled', () => {
      this.installEvent.set(null);
    });
  }

  async install(): Promise<void> {
    await this.installEvent()?.prompt();
    this.installEvent.set(null);
  }

  dismiss(): void {
    this.dismissed.set(true);
  }
}
