import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'ckm-splash',
  templateUrl: './splash.html',
  styleUrl: './splash.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Splash {}
