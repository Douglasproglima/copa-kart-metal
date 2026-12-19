import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AppHeader } from '../app-header/app-header';

@Component({
  selector: 'ckm-home',
  imports: [AppHeader],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {}
