import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { SwUpdate } from '@angular/service-worker';
import { Shell } from './shell';

@Component({ template: '<h1>Tela</h1>' })
class Screen {}

describe('Shell', () => {
  let fixture: ComponentFixture<Shell>;
  const element = () => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Shell],
      providers: [
        provideRouter([{ path: 'inicio', component: Screen }]),
        { provide: SwUpdate, useValue: { isEnabled: false } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(Shell);
  });

  it('shows the splash until the first screen is ready, then the header, the screen and the bottom nav', async () => {
    await fixture.whenStable();
    expect(element().querySelector('ckm-splash')).not.toBeNull();
    await TestBed.inject(Router).navigateByUrl('/inicio');
    await fixture.whenStable();
    expect(element().querySelector('ckm-splash')).toBeNull();
    expect(element().querySelector('ckm-app-header')).not.toBeNull();
    expect(element().querySelector('main h1')?.textContent).toBe('Tela');
    expect(element().querySelector('ckm-bottom-nav')).not.toBeNull();
  });

  it('shows the offline banner while the browser is offline', async () => {
    await TestBed.inject(Router).navigateByUrl('/inicio');
    window.dispatchEvent(new Event('offline'));
    await fixture.whenStable();
    expect(element().querySelector('ckm-offline-banner')).not.toBeNull();
    window.dispatchEvent(new Event('online'));
    await fixture.whenStable();
    expect(element().querySelector('ckm-offline-banner')).toBeNull();
  });
});
