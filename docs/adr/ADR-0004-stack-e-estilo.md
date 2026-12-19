# ADR-0004: Monorepo npm com Angular 22, TypeScript puro compartilhado e CSS nativo, sem Tailwind

- Estado: aceito
- Data: 2026-12-19

## Contexto

O `CLAUDE.md` já define a stack. Faltava registrar uma escolha que os documentos antigos da pasta de planejamento
contradiziam: o estilo. Parte deles pedia Tailwind, e o design system proíbe qualquer valor fora dos tokens `--ckm-*`.

## Decisão

- Monorepo com npm workspaces:
  - `apps/web`, o PWA em Angular 22;
  - `packages/shared`, em TypeScript puro, com os tipos gerados do banco e as regras sem I/O;
  - `supabase/` e `scripts/`.
- Node 26, a versão LTS que o Angular 22 aceita.
- Angular 22 com componentes standalone, zoneless, `OnPush`, Signals, o controle de fluxo novo, `inject()`, rotas com
  `loadComponent` e Vitest. As regras estão em `.claude/rules/frontend-angular.md`.
- Estilo em CSS e SCSS nativos, com os tokens em `apps/web/src/styles/tokens.css`. Sem Tailwind nem outro framework de
  utilitários. Sem biblioteca de componentes, como Material ou PrimeNG.
- Fontes no próprio app, com `@fontsource/oswald` (500 e 700) e `@fontsource/roboto-condensed` (400 e 700), para abrir
  sem internet e sem Google Fonts. A licença OFL-1.1 é liberada só para fontes (`.claude/rules/dependencias.md`).

## Alternativas descartadas

- **Tailwind com o tema mapeado para `--ckm-*`**: verboso e fácil de escapar para a paleta padrão.
- **NgRx**: Signals bastam para um app de leitura.

## Consequências

- O lint barra hex, `px` de espaçamento e `font-family` soltos no `.scss` de componente.
