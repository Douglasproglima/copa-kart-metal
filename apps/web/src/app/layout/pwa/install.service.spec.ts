import { TestBed } from '@angular/core/testing';
import { installPlatformFor, InstallService, isIosSafari } from './install.service';

const iphoneSafari =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const iphoneChrome =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/130.0 Mobile/15E148 Safari/604.1';
const androidChrome =
  'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36';
const desktopSafari =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';

describe('isIosSafari', () => {
  it.each([
    [iphoneSafari, true],
    [iphoneChrome, false],
    [androidChrome, false],
    [desktopSafari, false],
  ])('%s', (userAgent, expected) => {
    expect(isIosSafari(userAgent)).toBe(expected);
  });
});

describe('installPlatformFor', () => {
  it('shows the Share steps on Safari of the iPhone when the app is not installed', () => {
    expect(installPlatformFor(iphoneSafari, false, false)).toBe('ios');
  });

  it('shows nothing on Safari of the iPhone once the app is installed', () => {
    expect(installPlatformFor(iphoneSafari, true, false)).toBeNull();
  });

  it('shows nothing outside Safari of the iPhone', () => {
    expect(installPlatformFor(iphoneChrome, false, false)).toBeNull();
    expect(installPlatformFor(desktopSafari, false, false)).toBeNull();
  });

  it('offers the browser prompt on Android as soon as the browser allows it', () => {
    expect(installPlatformFor(androidChrome, false, true)).toBe('android');
  });

  it('shows nothing on Android while the browser has not allowed the prompt', () => {
    expect(installPlatformFor(androidChrome, false, false)).toBeNull();
  });
});

describe('InstallService', () => {
  function fireInstallEvent(): { prompted: () => number; event: Event } {
    let prompts = 0;
    const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      prompt: () => {
        prompts++;
        return Promise.resolve();
      },
    });
    window.dispatchEvent(event);
    return { prompted: () => prompts, event };
  }

  it('offers the install after the browser allows it, and prompts when asked', async () => {
    const service = TestBed.inject(InstallService);
    const { prompted, event } = fireInstallEvent();
    expect(event.defaultPrevented).toBe(true);
    expect(service.platform()).toBe('android');
    await service.install();
    expect(prompted()).toBe(1);
    expect(service.platform()).toBeNull();
  });

  it('stops offering once dismissed', () => {
    const service = TestBed.inject(InstallService);
    fireInstallEvent();
    service.dismiss();
    expect(service.platform()).toBeNull();
  });
});
