import { DISCARDED_STAGES_PER_DRIVER, MINIMUM_FINISHED_STAGES_FOR_DISCARD } from '../scoring/constants';
import { choosePlural, countOf } from './plural';

function discardedSubject(): string {
  return choosePlural(
    DISCARDED_STAGES_PER_DRIVER,
    'A pior etapa',
    `As ${String(DISCARDED_STAGES_PER_DRIVER)} piores etapas`,
  );
}

function discardedVerb(): string {
  return choosePlural(DISCARDED_STAGES_PER_DRIVER, 'não entra', 'não entram');
}

export function describeDiscardedStages(): string {
  return `${discardedSubject()} de cada piloto ${discardedVerb()}`;
}

export function describeDiscardPurpose(): string {
  return `${describeDiscardedStages()} na soma. Assim, quem faltou ou teve um dia ruim não fica para trás.`;
}

export function describeDiscardRule(): string {
  const minimumStages = countOf(MINIMUM_FINISHED_STAGES_FOR_DISCARD, 'etapa', 'etapas');
  return `${describeDiscardPurpose()} A Final sempre conta. Isso vale depois de ${minimumStages}.`;
}
