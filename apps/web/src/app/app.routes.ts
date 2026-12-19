import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },
  {
    path: 'inicio',
    title: 'Início',
    loadComponent: () => import('./features/inicio/inicio').then((module) => module.Inicio),
  },
  {
    path: 'classificacao',
    title: 'Classificação',
    loadComponent: () => import('./features/classificacao/classificacao').then((module) => module.Classificacao),
  },
  {
    path: 'etapas',
    title: 'Etapas',
    loadComponent: () => import('./features/etapas/etapas').then((module) => module.Etapas),
  },
  {
    path: 'regras',
    title: 'Regras',
    loadComponent: () => import('./features/regras/regras').then((module) => module.Regras),
  },
  { path: '**', redirectTo: 'inicio' },
];
