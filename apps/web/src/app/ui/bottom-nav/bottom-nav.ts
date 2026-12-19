import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

type NavigationIcon = 'home' | 'trophy' | 'calendar' | 'rules';

interface NavigationItem {
  readonly path: string;
  readonly label: string;
  readonly icon: NavigationIcon;
}

@Component({
  selector: 'ckm-bottom-nav',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './bottom-nav.html',
  styleUrl: './bottom-nav.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BottomNav {
  protected readonly items: readonly NavigationItem[] = [
    { path: '/inicio', label: 'Início', icon: 'home' },
    { path: '/classificacao', label: 'Classificação', icon: 'trophy' },
    { path: '/etapas', label: 'Etapas', icon: 'calendar' },
    { path: '/regras', label: 'Regras', icon: 'rules' },
  ];
}
