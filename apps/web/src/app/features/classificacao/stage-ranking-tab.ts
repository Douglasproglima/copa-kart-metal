import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { describeStageResult, type StageRankingRow } from '@copa-kart-metal/shared';
import { RankingRow } from '../../ui/ranking-row/ranking-row';
import { bonusLabels } from './bonus-labels';

export interface StageChoice {
  readonly id: number;
  readonly stageNumber: number;
  readonly title: string;
}

@Component({
  selector: 'ckm-stage-ranking-tab',
  imports: [RankingRow],
  templateUrl: './stage-ranking-tab.html',
  styleUrl: './stage-ranking-tab.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StageRankingTab {
  readonly stages = input.required<readonly StageChoice[]>();
  readonly chosenStageNumber = input.required<number | null>();
  readonly rows = input.required<readonly StageRankingRow[]>();
  readonly stageChosen = output<number>();

  protected bonusesOf(row: StageRankingRow): readonly string[] {
    return bonusLabels(row);
  }

  protected participationNote(row: StageRankingRow): string | null {
    return row.participation === 'completed' ? null : describeStageResult(row);
  }

  protected choose(value: string): void {
    this.stageChosen.emit(Number(value));
  }
}
