import { provideHttpClient } from '@angular/common/http';
import { ApplicationConfig, isDevMode, provideBrowserGlobalErrorListeners } from '@angular/core';
import {
  provideRouter,
  TitleStrategy,
  withInMemoryScrolling,
  withViewTransitions,
  type RouterFeatures,
} from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';
import { routes } from './app.routes';
import { PageTitleStrategy } from './layout/page-title.strategy';
import { screenPathOf, slideDirection } from './layout/shell/screen-slide';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function screenSlideFeatures(): RouterFeatures[] {
  const isChromiumEngine = 'userAgentData' in navigator;
  const slidesTheScreen = isChromiumEngine && !matchMedia(REDUCED_MOTION_QUERY).matches;
  return slidesTheScreen
    ? [
        withViewTransitions({
          skipInitialTransition: true,
          onViewTransitionCreated: ({ from, to }) => {
            const direction = slideDirection(screenPathOf(from), screenPathOf(to));
            document.documentElement.style.setProperty('--ckm-slide-dir', String(direction));
          },
        }),
      ]
    : [];
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    provideRouter(routes, withInMemoryScrolling({ anchorScrolling: 'enabled' }), ...screenSlideFeatures()),
    { provide: TitleStrategy, useClass: PageTitleStrategy },
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
  ],
};
