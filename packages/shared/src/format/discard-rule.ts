import { DISCARDED_STAGES_PER_DRIVER, MINIMUM_FINISHED_STAGES_FOR_DISCARD } from '../scoring/constants';
import { choosePlural } from './plural';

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

function minimumStages(): string {
  return `${String(MINIMUM_FINISHED_STAGES_FOR_DISCARD)} ${choosePlural(MINIMUM_FINISHED_STAGES_FOR_DISCARD, 'etapa', 'etapas')}`;
}

export function describeDiscardedStages(): string {
  return `${discardedSubject()} de cada piloto ${discardedVerb()}`;
}

export function describeDiscardRule(): string {
  return (
    `${describeDiscardedStages()} na soma. ` +
    'Assim, quem faltou ou teve um dia ruim não fica para trás. A Final sempre conta. ' +
    `Isso vale depois de ${minimumStages()}.`
  );
}
