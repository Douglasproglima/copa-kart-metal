import { WEIGHT_TENTHS_PER_UNIT } from '../scoring/constants';

const weightFormat = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export function formatWeight(weightTenths: number): string {
  return `${weightFormat.format(weightTenths / WEIGHT_TENTHS_PER_UNIT)}x`;
}
