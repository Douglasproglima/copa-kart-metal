import { stageWinnerDriverId } from './stage-winner';

const finished = { id: 1, status: 'finished' } as const;

const completed = (stageId: number, driverId: number, finishPosition: number) => ({
  stageId,
  driverId,
  completed: true,
  finishPosition,
});

describe('stageWinnerDriverId', () => {
  it('is the driver who completed the stage in 1st place', () => {
    expect(stageWinnerDriverId(finished, [completed(1, 7, 2), completed(1, 8, 1)])).toBe(8);
  });

  it('ignores the results of other stages', () => {
    expect(stageWinnerDriverId(finished, [completed(2, 9, 1), completed(1, 8, 1)])).toBe(8);
  });

  it('ignores who is in 1st place but did not complete the stage', () => {
    const notCompleted = { stageId: 1, driverId: 7, completed: false, finishPosition: 1 };
    expect(stageWinnerDriverId(finished, [notCompleted])).toBeNull();
  });

  it('is nobody when no one finished in 1st place', () => {
    expect(stageWinnerDriverId(finished, [completed(1, 7, 2)])).toBeNull();
  });

  it.each(['upcoming', 'cancelled'] as const)('is nobody on a %s stage, even with a result in 1st place', (status) => {
    expect(stageWinnerDriverId({ id: 1, status }, [completed(1, 7, 1)])).toBeNull();
  });
});
