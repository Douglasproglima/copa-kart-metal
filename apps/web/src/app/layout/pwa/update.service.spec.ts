import { TestBed } from '@angular/core/testing';
import { SwUpdate, VersionEvent } from '@angular/service-worker';
import { Subject } from 'rxjs';
import { PAGE_RELOAD } from './page-reload';
import { UpdateService } from './update.service';

describe('UpdateService', () => {
  const versionUpdates = new Subject<VersionEvent>();
  const swUpdate = {
    isEnabled: true,
    versionUpdates,
    activateUpdate: vi.fn(() => Promise.resolve(true)),
    checkForUpdate: vi.fn(() => Promise.resolve(true)),
  };
  const reload = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        { provide: SwUpdate, useValue: swUpdate },
        { provide: PAGE_RELOAD, useValue: reload },
      ],
    });
  });

  it('is not ready until a new version is ready', () => {
    const service = TestBed.inject(UpdateService);
    versionUpdates.next({ type: 'VERSION_DETECTED', version: { hash: 'a' } });
    expect(service.updateReady()).toBe(false);
  });

  it('becomes ready on VERSION_READY', () => {
    const service = TestBed.inject(UpdateService);
    versionUpdates.next({
      type: 'VERSION_READY',
      currentVersion: { hash: 'a' },
      latestVersion: { hash: 'b' },
    });
    expect(service.updateReady()).toBe(true);
  });

  it('activates the new version and reloads when applied', async () => {
    await TestBed.inject(UpdateService).apply();
    expect(swUpdate.activateUpdate).toHaveBeenCalledOnce();
    expect(reload).toHaveBeenCalledOnce();
  });

  it('looks for a new version when the app becomes visible again', () => {
    TestBed.inject(UpdateService);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(swUpdate.checkForUpdate).toHaveBeenCalled();
  });
});
