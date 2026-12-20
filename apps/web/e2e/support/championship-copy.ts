import type { Page } from '@playwright/test';
import { localSupabaseRestUrl } from './supabase-rest';

export const localCopyUrl = 'http://127.0.0.1:15321/snapshot.json';
export const copyChampionshipName = 'Copa da Cópia 2027';
export const copyGeneratedAt = '2026-12-19T12:00:00Z';

const timestamps = { created_at: '2026-12-19T22:55:29+00:00', updated_at: '2026-12-19T22:55:29+00:00' };

export function exampleCopyFile(): object {
  const stage = (id: number, status: string, startsAt: string | null) => ({
    id,
    championship_id: 1,
    stage_number: id,
    title: `Etapa ${String(id)}`,
    location: 'Kartódromo da Cópia',
    starts_at: startsAt,
    status,
    weight: 1.0,
    is_final: false,
    ...timestamps,
  });
  const driver = (id: number, nickname: string | null, firstName: string | null) => ({
    id,
    championship_id: 1,
    nickname,
    first_name: firstName,
    photo_path: null,
    draw_order: null,
    ...timestamps,
  });
  const result = (id: number, driverId: number, position: number) => ({
    id,
    championship_id: 1,
    stage_id: 1,
    driver_id: driverId,
    completed: true,
    finish_position: position,
    pole: false,
    fastest_lap: false,
    kart_number: null,
    ...timestamps,
  });
  return {
    generatedAt: copyGeneratedAt,
    championships: [{ id: 1, name: copyChampionshipName, is_current: true, ...timestamps }],
    drivers: [driver(1, 'Dinamite', 'Carlos'), driver(2, 'Relâmpago', null), driver(3, null, 'Ana Paula')],
    stages: [stage(1, 'finished', null), stage(2, 'upcoming', '2099-04-24T21:00:00+00:00')],
    race_results: [result(1, 1, 1), result(2, 2, 2), result(3, 3, 3)],
    stage_entries: [],
  };
}

export type DatabaseFailure = 540 | 503 | 'network';

export async function failTheDatabase(page: Page, failure: DatabaseFailure): Promise<void> {
  await page.route(`${localSupabaseRestUrl}/**`, async (route) => {
    if (route.request().method() === 'OPTIONS') {
      await route.fallback();
      return;
    }
    if (failure === 'network') {
      await route.abort('failed');
      return;
    }
    await route.fulfill({
      status: failure,
      headers: { 'access-control-allow-origin': '*' },
      json: { message: 'the database is down' },
    });
  });
}

export async function serveTheCopy(page: Page, file: object = exampleCopyFile()): Promise<void> {
  await page.route(localCopyUrl, async (route) => {
    await route.fulfill({ json: file, headers: { 'access-control-allow-origin': '*' } });
  });
}

export async function failTheCopy(page: Page): Promise<void> {
  await page.route(localCopyUrl, async (route) => {
    await route.fulfill({ status: 404, headers: { 'access-control-allow-origin': '*' }, body: 'not found' });
  });
}
