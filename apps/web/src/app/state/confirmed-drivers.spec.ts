import { confirmedDriversOf } from './confirmed-drivers';

const drivers = [
  { id: 1, name: 'Zeca', photoPath: null, drawOrder: null },
  { id: 2, name: 'Beto', photoPath: null, drawOrder: null },
];

describe('confirmedDriversOf', () => {
  it('turns the ids of the data layer into the confirmed names of the stage, without the unchecked one', () => {
    const entries = [
      { stageId: 5, driverId: 1, confirmed: true, updatedAt: new Date('2027-01-10T12:00:00Z') },
      { stageId: 5, driverId: 2, confirmed: false, updatedAt: new Date('2027-01-11T12:00:00Z') },
    ];
    expect(confirmedDriversOf(5, { drivers, entries })).toEqual({
      names: ['Zeca'],
      updatedAt: new Date('2027-01-11T12:00:00Z'),
    });
  });

  it('has no list for a stage with no entries', () => {
    expect(confirmedDriversOf(5, { drivers, entries: [] })).toBeNull();
  });
});
