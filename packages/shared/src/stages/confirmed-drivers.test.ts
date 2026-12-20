import { confirmedDriversOfStage, type EntryDriver, type StageEntryInput } from './confirmed-drivers';

const drivers: EntryDriver[] = [
  { id: '1', nickname: 'Zeca' },
  { id: '2', nickname: 'Ágata' },
  { id: '3', nickname: 'Beto' },
  { id: '10', nickname: 'Piloto 10' },
  { id: '9', nickname: 'Piloto 9' },
];

function entry(stageId: string, driverId: string, change: { confirmed: boolean; at: string }): StageEntryInput {
  return { stageId, driverId, confirmed: change.confirmed, updatedAt: new Date(change.at) };
}

describe('confirmedDriversOfStage', () => {
  it('lists only the confirmed drivers of the stage, in alphabetical order, ignoring accents', () => {
    const entries = [
      entry('5', '1', { confirmed: true, at: '2027-01-10T12:00:00Z' }),
      entry('5', '3', { confirmed: true, at: '2027-01-10T12:00:00Z' }),
      entry('5', '2', { confirmed: true, at: '2027-01-10T12:00:00Z' }),
    ];
    expect(confirmedDriversOfStage('5', entries, drivers)?.nicknames).toEqual(['Ágata', 'Beto', 'Zeca']);
  });

  it('puts "Piloto 9" before "Piloto 10", because the numbers are compared as numbers', () => {
    const entries = [
      entry('5', '10', { confirmed: true, at: '2027-01-10T12:00:00Z' }),
      entry('5', '9', { confirmed: true, at: '2027-01-10T12:00:00Z' }),
    ];
    expect(confirmedDriversOfStage('5', entries, drivers)?.nicknames).toEqual(['Piloto 9', 'Piloto 10']);
  });

  it('leaves out the driver who was unchecked', () => {
    const entries = [
      entry('5', '1', { confirmed: true, at: '2027-01-10T12:00:00Z' }),
      entry('5', '3', { confirmed: false, at: '2027-01-11T12:00:00Z' }),
    ];
    expect(confirmedDriversOfStage('5', entries, drivers)?.nicknames).toEqual(['Zeca']);
  });

  it('dates the list by the latest change of any row of the stage, even the one who left', () => {
    const entries = [
      entry('5', '1', { confirmed: true, at: '2027-01-10T12:00:00Z' }),
      entry('5', '3', { confirmed: false, at: '2027-01-12T09:30:00Z' }),
      entry('5', '2', { confirmed: true, at: '2027-01-11T12:00:00Z' }),
    ];
    expect(confirmedDriversOfStage('5', entries, drivers)?.updatedAt).toEqual(new Date('2027-01-12T09:30:00Z'));
  });

  it('ignores the entries of other stages', () => {
    const entries = [
      entry('5', '1', { confirmed: true, at: '2027-01-10T12:00:00Z' }),
      entry('6', '3', { confirmed: true, at: '2027-02-10T12:00:00Z' }),
    ];
    const confirmed = confirmedDriversOfStage('5', entries, drivers);
    expect(confirmed?.nicknames).toEqual(['Zeca']);
    expect(confirmed?.updatedAt).toEqual(new Date('2027-01-10T12:00:00Z'));
  });

  it('has no list for a stage without entries', () => {
    expect(confirmedDriversOfStage('5', [], drivers)).toBeNull();
  });

  it('has no list when everyone was unchecked', () => {
    expect(
      confirmedDriversOfStage('5', [entry('5', '1', { confirmed: false, at: '2027-01-10T12:00:00Z' })], drivers),
    ).toBeNull();
  });

  it('skips an entry whose driver is not in the championship list', () => {
    const entries = [
      entry('5', '1', { confirmed: true, at: '2027-01-10T12:00:00Z' }),
      entry('5', '99', { confirmed: true, at: '2027-01-10T12:00:00Z' }),
    ];
    expect(confirmedDriversOfStage('5', entries, drivers)?.nicknames).toEqual(['Zeca']);
  });
});
