import { toStandingsInput } from './standings-input';

describe('toStandingsInput', () => {
  const data = {
    stages: [
      {
        id: 11,
        stageNumber: 3,
        title: 'Etapa 3',
        location: null,
        startsAt: null,
        status: 'finished' as const,
        weightTenths: 12,
        isFinal: false,
      },
    ],
    drivers: [{ id: 7, nickname: 'Piloto 07', photoPath: null, drawOrder: 2 }],
    results: [
      { stageId: 11, driverId: 7, completed: true, finishPosition: 4, pole: true, fastestLap: false, kartNumber: 9 },
      {
        stageId: 11,
        driverId: 8,
        completed: false,
        finishPosition: null,
        pole: false,
        fastestLap: false,
        kartNumber: null,
      },
    ],
  };

  it('turns the ids into text and keeps the weight in tenths', () => {
    const input = toStandingsInput(data);
    expect(input.stages).toEqual([{ id: '11', number: 3, status: 'finished', weightTenths: 12, isFinal: false }]);
    expect(input.drivers).toEqual([{ id: '7', nickname: 'Piloto 07', drawOrder: 2 }]);
  });

  it('turns a row with a position into a completed result', () => {
    expect(toStandingsInput(data).results[0]).toEqual({
      driverId: '7',
      stageId: '11',
      pole: true,
      fastestLap: false,
      completed: true,
      position: 4,
    });
  });

  it('turns a row without a position into a result that did not complete', () => {
    expect(toStandingsInput(data).results[1]).toEqual({
      driverId: '8',
      stageId: '11',
      pole: false,
      fastestLap: false,
      completed: false,
      position: null,
    });
  });
});
