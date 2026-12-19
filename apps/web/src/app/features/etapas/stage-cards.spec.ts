import { toStageCards } from './stage-cards';

type Input = Parameters<typeof toStageCards>[0];

const stage = (id: number, overrides: Partial<Input['stages'][number]> = {}): Input['stages'][number] => ({
  id,
  stageNumber: id,
  title: `Etapa ${String(id)}`,
  location: null,
  startsAt: new Date('2027-02-01T21:00:00Z'),
  status: 'upcoming',
  weightTenths: 10,
  isFinal: false,
  ...overrides,
});

const driver = (id: number, nickname: string): Input['drivers'][number] => ({
  id,
  nickname,
  photoPath: null,
  drawOrder: null,
});

const result = (stageId: number, driverId: number, position: number | null): Input['results'][number] =>
  position === null
    ? { stageId, driverId, completed: false, finishPosition: null, pole: false, fastestLap: false, kartNumber: null }
    : {
        stageId,
        driverId,
        completed: true,
        finishPosition: position,
        pole: false,
        fastestLap: false,
        kartNumber: null,
      };

describe('toStageCards', () => {
  it('lists every stage in stage-number order, whatever the order they arrive', () => {
    const cards = toStageCards({ stages: [stage(3), stage(1), stage(2)], drivers: [], results: [] });
    expect(cards.map((card) => card.number)).toEqual([1, 2, 3]);
  });

  it('does not assume seven stages', () => {
    expect(toStageCards({ stages: [stage(1), stage(2)], drivers: [], results: [] })).toHaveLength(2);
  });

  it('marks as next only the stage the store points to', () => {
    const cards = toStageCards({ stages: [stage(1), stage(2), stage(3)], drivers: [], results: [] }, 2);
    expect(cards.filter((card) => card.isNext).map((card) => card.number)).toEqual([2]);
  });

  it('has no next stage when the store points to none', () => {
    const cards = toStageCards({ stages: [stage(1), stage(2)], drivers: [], results: [] });
    expect(cards.some((card) => card.isNext)).toBe(false);
  });

  it('names the winner of a finished stage by nickname', () => {
    const card = toStageCards({
      stages: [stage(1, { status: 'finished' })],
      drivers: [driver(7, 'Piloto 07'), driver(8, 'Piloto 08')],
      results: [result(1, 8, 2), result(1, 7, 1)],
    }).at(0);
    expect(card?.winnerNickname).toBe('Piloto 07');
  });

  it('gives no winner to a finished stage whose first place did not complete or is missing', () => {
    const card = toStageCards({
      stages: [stage(1, { status: 'finished' })],
      drivers: [driver(7, 'Piloto 07')],
      results: [result(1, 7, null)],
    }).at(0);
    expect(card?.winnerNickname).toBeNull();
  });

  it('gives no winner to a cancelled stage, even with results typed in', () => {
    const card = toStageCards({
      stages: [stage(1, { status: 'cancelled' })],
      drivers: [driver(7, 'Piloto 07')],
      results: [result(1, 7, 1)],
    }).at(0);
    expect(card?.winnerNickname).toBeNull();
  });

  it('does not make the final the next stage just because it is the final (DD-052)', () => {
    const cards = toStageCards({ stages: [stage(1), stage(2, { isFinal: true })], drivers: [], results: [] }, 1);
    expect(cards.map((card) => [card.number, card.isFinal, card.isNext])).toEqual([
      [1, false, true],
      [2, true, false],
    ]);
  });

  it('keeps the final marker', () => {
    const card = toStageCards({ stages: [stage(1, { isFinal: true })], drivers: [], results: [] }).at(0);
    expect(card?.isFinal).toBe(true);
  });
});
