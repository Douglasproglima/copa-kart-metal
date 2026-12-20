import {
  HALF_UP_ROUNDING_OFFSET,
  MINIMUM_BASE_POINTS,
  BASE_POINTS_AT_POSITION_ZERO,
  TOP_FIVE_BASE_POINTS,
  WEIGHT_TENTHS_PER_UNIT,
} from './constants';

export function basePoints(position: number): number {
  if (position <= TOP_FIVE_BASE_POINTS.length) {
    return TOP_FIVE_BASE_POINTS[position - 1];
  }
  return Math.max(MINIMUM_BASE_POINTS, BASE_POINTS_AT_POSITION_ZERO - position);
}

export function applyWeight(base: number, weightTenths: number): number {
  return Math.floor((base * weightTenths + HALF_UP_ROUNDING_OFFSET) / WEIGHT_TENTHS_PER_UNIT);
}

export function stagePoints(weightTenths: number, position: number): number {
  return Math.max(MINIMUM_BASE_POINTS, applyWeight(basePoints(position), weightTenths));
}
