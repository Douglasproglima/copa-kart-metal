import { Page } from '@playwright/test';

export const localSupabaseRestUrl = 'http://127.0.0.1:15321/rest/v1';

export const anyApikey = 'e2e-apikey';

const missingApikeyBody = { message: 'No API key found in request', hint: 'No `apikey` request header found.' };

export async function rejectRestCallsWithoutApikey(page: Page): Promise<void> {
  await page.route(`${localSupabaseRestUrl}/**`, async (route) => {
    const isPreflight = route.request().method() === 'OPTIONS';
    if (isPreflight || route.request().headers()['apikey']) {
      await route.fallback();
      return;
    }
    await route.fulfill({ status: 401, headers: { 'access-control-allow-origin': '*' }, json: missingApikeyBody });
  });
}

export interface ChampionshipRead {
  readonly status: number;
  readonly names: readonly string[];
  readonly dateHeader: string | null;
}

export async function readCurrentChampionship(page: Page, apikey?: string): Promise<ChampionshipRead> {
  return page.evaluate(
    async ({ url, key }) => {
      try {
        const response = await fetch(`${url}/championships?is_current=eq.true&select=name`, {
          headers: key === undefined ? {} : { apikey: key },
        });
        const body = (await response.json()) as unknown;
        const rows = Array.isArray(body) ? (body as { name?: string }[]) : [];
        return {
          status: response.status,
          names: rows.flatMap((row) => (row.name === undefined ? [] : [row.name])),
          dateHeader: response.headers.get('Date'),
        };
      } catch {
        return { status: 0, names: [], dateHeader: null };
      }
    },
    { url: localSupabaseRestUrl, key: apikey },
  );
}

export async function answerWithoutCurrentChampionship(page: Page): Promise<void> {
  await page.route(`${localSupabaseRestUrl}/championships*`, async (route) => {
    if (route.request().method() === 'OPTIONS') {
      await route.fallback();
      return;
    }
    await route.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, json: [] });
  });
}

export async function failTheConfirmedDriversRead(page: Page): Promise<void> {
  await page.route(`${localSupabaseRestUrl}/stage_entries*`, async (route) => {
    if (route.request().method() === 'OPTIONS') {
      await route.fallback();
      return;
    }
    await route.fulfill({ status: 500, headers: { 'access-control-allow-origin': '*' }, json: { message: 'boom' } });
  });
}

export async function serveTables(page: Page, tables: Readonly<Record<string, readonly object[]>>): Promise<void> {
  await page.route(`${localSupabaseRestUrl}/*`, async (route) => {
    if (route.request().method() === 'OPTIONS') {
      await route.fallback();
      return;
    }
    const table = new URL(route.request().url()).pathname.split('/').pop() ?? '';
    await route.fulfill({
      json: tables[table] ?? [],
      headers: { 'access-control-allow-origin': '*', date: new Date().toUTCString() },
    });
  });
}
