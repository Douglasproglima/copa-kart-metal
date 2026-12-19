import { defineConfig, devices } from '@playwright/test';

const port = Number(process.env.E2E_PORT ?? 4300);
const appUrl = `http://localhost:${String(port)}/copa-kart-metal/`;

export default defineConfig({
  testDir: 'apps/web/e2e',
  fullyParallel: true,
  forbidOnly: true,
  reporter: [['list']],
  use: {
    baseURL: appUrl,
    trace: 'retain-on-failure',
    reducedMotion: 'reduce',
  },
  projects: [
    { name: 'android', use: { ...devices['Pixel 7'] } },
    { name: 'iphone', use: { ...devices['iPhone 15'] } },
  ],
  webServer: {
    command: 'npm run build:e2e -w apps/web && node scripts/serve-pages.mjs',
    url: appUrl,
    env: { PORT: String(port) },
    reuseExistingServer: false,
    timeout: 300_000,
  },
});
