import { defineConfig, devices } from '@playwright/test';

const port = 4300;
const appUrl = `http://localhost:${String(port)}/copa-kart-metal/`;

export default defineConfig({
  testDir: 'apps/web/e2e',
  fullyParallel: true,
  forbidOnly: true,
  reporter: [['list']],
  use: {
    baseURL: appUrl,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'android', use: { ...devices['Pixel 7'] } },
    { name: 'iphone', use: { ...devices['iPhone 15'] } },
  ],
  webServer: {
    command: 'npm run build && node scripts/serve-pages.mjs',
    url: appUrl,
    env: { PORT: String(port) },
    reuseExistingServer: false,
    timeout: 300_000,
  },
});

export const lintProbe: any = 1;
