<p align="center">
  <img src="apps/web/public/icons/icon-192.png" alt="Brasão da Copa Kart Metal" width="160" height="160">
</p>

<h1 align="center">Copa Kart Metal</h1>

<p align="center">
  O campeonato de kart dos amigos do Metal no seu celular: as etapas, os resultados e a classificação dos pilotos.
</p>

<p align="center">
  <a href="https://github.com/Douglasproglima/copa-kart-metal/actions/workflows/ci.yml"><img src="https://github.com/Douglasproglima/copa-kart-metal/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/Douglasproglima/copa-kart-metal/actions/workflows/deploy.yml"><img src="https://github.com/Douglasproglima/copa-kart-metal/actions/workflows/deploy.yml/badge.svg" alt="Deploy"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licen%C3%A7a-MIT-blue.svg" alt="Licença MIT"></a>
  <a href="https://angular.dev/"><img src="https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white" alt="Angular 22"></a>
  <img src="https://img.shields.io/badge/PWA-instal%C3%A1vel-5A0FC8" alt="PWA instalável">
</p>

<p align="center">
  <a href="https://douglasproglima.github.io/copa-kart-metal/"><strong>Abrir o app</strong></a>
</p>

<p align="center">
  <img src="docs/images/tela-inicial.png" alt="Tela inicial do app, com o cabeçalho Copa Kart Metal e o texto de apresentação" width="260">
</p>

## O que é

A Copa Kart Metal é um app para acompanhar o campeonato de kart que os amigos do Metal disputam juntos. Ele abre no
navegador e foi feito para ser instalado na tela inicial do Android e do iPhone.

O app só lê. Quem lança o resultado de cada etapa é o admin, pelo painel do Supabase. Não existe login nem tela de
edição.

O app mostra:

- as etapas do campeonato, com data, peso e situação;
- o resultado de cada etapa;
- a classificação geral dos pilotos;
- as regras de pontuação.

Nesta fase o app mostra só a tela inicial. As quatro telas chegam nas próximas fases, antes da primeira corrida, marcada
para 16/01/2027.

## Stack

| Parte | Tecnologia |
|---|---|
| App | Angular 22, com Signals, sem zone.js, instalável como PWA |
| Código compartilhado | TypeScript puro em `packages/shared` |
| Dados | Supabase: Postgres, RLS e leitura anônima |
| Testes | Vitest, pgTAP e Playwright (Android e iPhone) |
| Hospedagem | GitHub Pages, publicado pelo GitHub Actions |

## Como rodar

Use o Node da versão do `.nvmrc`.

```bash
npm ci
npm run build
npm test
npm run e2e
```

O `npm run e2e` serve o build sob `/copa-kart-metal/`, como o GitHub Pages, e roda nos dois navegadores. Antes da
primeira vez, instale-os com `npx playwright install chromium webkit`.

O banco local sobe com `npm run db:start` e precisa do Docker. O passo a passo está em
[`.claude/rules/testes.md`](.claude/rules/testes.md).

## Como contribuir

Leia o [`AGENTS.md`](AGENTS.md) e o [`docs/ROADMAP.md`](docs/ROADMAP.md). Toda mudança sai da `develop` e volta por PR.

## Créditos

- Ideia e campeonato: os amigos do Metal, que correm juntos no kart.
- Desenvolvimento: [Douglasproglima](https://github.com/Douglasproglima).
- Fontes: Oswald e Roboto Condensed, sob a SIL Open Font License 1.1, servidas pelo próprio app com o Fontsource.
- Feito com Angular, Supabase e GitHub Pages.
- O app não tem vínculo com nenhum kartódromo e não tem fins lucrativos.

## Licença

[MIT](LICENSE), com o titular Douglasproglima.
