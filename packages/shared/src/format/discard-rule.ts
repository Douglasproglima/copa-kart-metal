import { DISCARDED_STAGES_PER_DRIVER, MINIMUM_FINISHED_STAGES_FOR_DISCARD } from '../scoring/constants';

function discardedSubject(count: number): string {
  return count === 1 ? 'A pior etapa' : `As ${String(count)} piores etapas`;
}

function discardedVerb(count: number): string {
  return count === 1 ? 'não entra' : 'não entram';
}

function stagesCount(count: number): string {
  return count === 1 ? '1 etapa' : `${String(count)} etapas`;
}

export function describeDiscardedStages(discardedStages: number = DISCARDED_STAGES_PER_DRIVER): string {
  return `${discardedSubject(discardedStages)} de cada piloto ${discardedVerb(discardedStages)}`;
}

export function describeDiscardRule(
  discardedStages: number = DISCARDED_STAGES_PER_DRIVER,
  minimumFinishedStages: number = MINIMUM_FINISHED_STAGES_FOR_DISCARD,
): string {
  return (
    `${describeDiscardedStages(discardedStages)} na soma. ` +
    'Assim, quem faltou ou teve um dia ruim não fica para trás. A Final sempre conta. ' +
    `Isso vale depois de ${stagesCount(minimumFinishedStages)}.`
  );
}
