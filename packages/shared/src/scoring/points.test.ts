import { applyWeight, basePoints, stagePoints } from './points';

const WEIGHTS_OF_2027_IN_TENTHS = [10, 12, 15, 18, 20];

const POINTS_TABLE_OF_2027: readonly (readonly number[])[] = [
  [35, 42, 53, 63, 70],
  [32, 38, 48, 58, 64],
  [30, 36, 45, 54, 60],
  [28, 34, 42, 50, 56],
  [26, 31, 39, 47, 52],
  [25, 30, 38, 45, 50],
  [24, 29, 36, 43, 48],
  [23, 28, 35, 41, 46],
  [22, 26, 33, 40, 44],
  [21, 25, 32, 38, 42],
  [20, 24, 30, 36, 40],
  [19, 23, 29, 34, 38],
  [18, 22, 27, 32, 36],
  [17, 20, 26, 31, 34],
  [16, 19, 24, 29, 32],
  [15, 18, 23, 27, 30],
  [14, 17, 21, 25, 28],
  [13, 16, 20, 23, 26],
  [12, 14, 18, 22, 24],
  [11, 13, 17, 20, 22],
  [10, 12, 15, 18, 20],
  [9, 11, 14, 16, 18],
  [8, 10, 12, 14, 16],
  [7, 8, 11, 13, 14],
  [6, 7, 9, 11, 12],
  [5, 6, 8, 9, 10],
  [4, 5, 6, 7, 8],
  [3, 4, 5, 5, 6],
  [2, 2, 3, 4, 4],
  [1, 1, 2, 2, 2],
];

function exactHalfUpProduct(base: number, weightTenths: number): number {
  const product = base * weightTenths;
  const wholePart = Math.trunc(product / 10);
  const remainder = product % 10;
  return remainder >= 5 ? wholePart + 1 : wholePart;
}

describe('basePoints', () => {
  it.each([
    [1, 35],
    [2, 32],
    [3, 30],
    [4, 28],
    [5, 26],
    [6, 25],
    [30, 1],
    [31, 1],
    [35, 1],
  ])('position %i is worth %i base points', (position, expected) => {
    expect(basePoints(position)).toBe(expected);
  });
});

describe('applyWeight', () => {
  it('2.3 x 25 = 58', () => {
    expect(applyWeight(25, 23)).toBe(58);
  });

  it('matches the exact integer calculation for every weight from 0.1 to 5.0 and every base from 1 to 35', () => {
    const mismatches: string[] = [];
    for (let weightTenths = 1; weightTenths <= 50; weightTenths += 1) {
      for (let base = 1; base <= 35; base += 1) {
        if (applyWeight(base, weightTenths) !== exactHalfUpProduct(base, weightTenths)) {
          mismatches.push(`${String(base)} x ${String(weightTenths)}`);
        }
      }
    }
    expect(mismatches).toEqual([]);
  });
});

describe('stagePoints with the 2027 weights', () => {
  it.each(POINTS_TABLE_OF_2027.map((row, index) => [index + 1, row] as const))(
    'position %i matches the table of ADR-0008',
    (position, expectedRow) => {
      const calculatedRow = WEIGHTS_OF_2027_IN_TENTHS.map((weightTenths) => stagePoints(weightTenths, position));
      expect(calculatedRow).toEqual(expectedRow);
    },
  );
});

describe('stagePoints, the minimum of 1 point after the weight', () => {
  it('gives the 30th place 1 point, and not 0, with weight 0.4', () => {
    expect(stagePoints(4, 30)).toBe(1);
  });

  it('gives 1 point to every completed position when the weight is 0.1', () => {
    const points = Array.from({ length: 35 }, (_, index) => stagePoints(1, index + 1));
    expect(Math.min(...points)).toBe(1);
  });
});
