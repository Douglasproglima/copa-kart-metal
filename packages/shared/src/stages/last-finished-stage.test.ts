import { lastFinishedStage } from './last-finished-stage';

const stage = (number: number, status: 'upcoming' | 'finished' | 'cancelled') => ({ number, status });

describe('lastFinishedStage', () => {
  it('is the finished stage with the highest number, whatever the order of the list', () => {
    expect(lastFinishedStage([stage(3, 'finished'), stage(1, 'finished'), stage(2, 'finished')])).toEqual(
      stage(3, 'finished'),
    );
  });

  it('ignores the upcoming and the cancelled stages, even the ones with a higher number', () => {
    expect(lastFinishedStage([stage(1, 'finished'), stage(2, 'cancelled'), stage(3, 'upcoming')])).toEqual(
      stage(1, 'finished'),
    );
  });

  it('is null while no stage is finished', () => {
    expect(lastFinishedStage([stage(1, 'upcoming'), stage(2, 'cancelled')])).toBeNull();
    expect(lastFinishedStage([])).toBeNull();
  });

  it('keeps the other fields of the stage the caller passed', () => {
    expect(lastFinishedStage([{ ...stage(2, 'finished'), title: 'Etapa 2' }])?.title).toBe('Etapa 2');
  });
});
