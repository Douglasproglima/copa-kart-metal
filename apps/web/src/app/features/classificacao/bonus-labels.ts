import { FASTEST_LAP_BONUS, POLE_BONUS } from '@copa-kart-metal/shared';

export const POLE_LABEL = `Pole +${String(POLE_BONUS)}`;
export const FASTEST_LAP_LABEL = `Volta mais rápida +${String(FASTEST_LAP_BONUS)}`;

export function bonusLabels({ pole, fastestLap }: { readonly pole: boolean; readonly fastestLap: boolean }): string[] {
  return [...(pole ? [POLE_LABEL] : []), ...(fastestLap ? [FASTEST_LAP_LABEL] : [])];
}
