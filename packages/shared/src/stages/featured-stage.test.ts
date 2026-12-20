import { pickFeaturedStage } from './featured-stage';

type Status = 'upcoming' | 'finished' | 'cancelled';

const stage = (name: string, status: Status, startsAt: Date | null) => ({ name, status, startsAt });
const date = new Date('2027-02-13T21:00:00Z');

describe('pickFeaturedStage', () => {
  it('is the first upcoming stage that has a date, and it is the next one', () => {
    const featured = pickFeaturedStage([
      stage('done', 'finished', date),
      stage('undated', 'upcoming', null),
      stage('first dated', 'upcoming', date),
      stage('second dated', 'upcoming', new Date('2027-03-13T21:00:00Z')),
    ]);
    expect(featured?.stage.name).toBe('first dated');
    expect(featured?.isNext).toBe(true);
  });

  it('is the first upcoming stage without a date, and not the next one, when no upcoming stage has a date', () => {
    const featured = pickFeaturedStage([
      stage('done', 'finished', date),
      stage('first undated', 'upcoming', null),
      stage('second undated', 'upcoming', null),
    ]);
    expect(featured?.stage.name).toBe('first undated');
    expect(featured?.isNext).toBe(false);
  });

  it('ignores the stages that are finished or cancelled, even with a date in the future', () => {
    expect(pickFeaturedStage([stage('done', 'finished', date), stage('off', 'cancelled', date)])).toBeNull();
  });

  it('is null when there is no stage', () => {
    expect(pickFeaturedStage([])).toBeNull();
  });
});
