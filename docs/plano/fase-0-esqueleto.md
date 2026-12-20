# Fase 0: o esqueleto publicado

Meta: 23/12/2026. A fase fecha com a release `v0.1.0`, que publica uma tela vazia com o tema e os ícones em
`https://douglasproglima.github.io/copa-kart-metal/`. Publicar cedo prova o GitHub Pages, o `base-href`, o `404.html` e
o service worker antes das telas de verdade.

Nada desta fase depende das perguntas que ainda estão com o dono.

## Ordem e paralelo

```text
T0.1 ──┬── T0.2 ──┐
       └── T0.4 ──┴── T0.3 ── T0.5 ── T0.6 ── release v0.1.0
```

- A T0.1 vem antes de tudo e é a única que mexe no `package.json` e no `package-lock.json`. Ela instala todas as
  ferramentas da fase. Assim as outras não brigam pelo lock.
- A T0.2 e a T0.4 tocam pastas diferentes e podem andar em duas sessões de Desenvolvedor. A T0.4 não mexe no
  `package.json`. Se a T0.2 precisar ajustar um script `db:*`, mexe só nessa linha.
- A T0.3 (CI) vem depois das duas, para os jobs de banco e de e2e já terem o que rodar.

## Arquivos de apoio

Copiados da pasta de planejamento, sem mudança (sha256 igual ao da origem):

| Arquivo | Origem | Usado em |
|---|---|---|
| `docs/plano/apoio/tokens.css` | `Design System/tokens.css` v1.1.0 | T0.4 |
| `docs/plano/apoio/icones/icon-pwa-maskable-proposta.jpg` | arte do ícone do app | T0.4 |
| `docs/plano/apoio/icones/monograma-favicon-proposta.jpg` | monograma "CKM" | T0.4 |
| `docs/plano/apoio/icones/favicon.svg` | favicon de 16 px | T0.4 |
| `docs/plano/apoio/marca/logo-oficial.png` | `Copa Kart Metal - Logo Oficial.png`, 1024 x 1024, 2,1 MB | T0.6 |

Cada cópia sai de `docs/plano/apoio/` depois que o arquivo chega ao destino final. Quem remove é o Planejador, numa PR
de docs. O `docs/plano/apoio/README.md` diz o que vale quando a cópia diverge do plano.

## T0.1 · chore: o monorepo

Toca: `package.json`, `package-lock.json`, `.nvmrc`, `.npmrc` (se precisar), `tsconfig.base.json`, `eslint.config.js`,
`.prettierrc`, `.prettierignore`, `.stylelintrc.json`, `apps/web/**` (o esqueleto do Angular), `packages/shared/**`
(o esqueleto), `LICENSE`.

- npm workspaces com `apps/web` e `packages/shared`. Um `package-lock.json` só, na raiz.
- `.nvmrc` e `engines` com a versão LTS do Node que o Angular 22 suporta, conferida na documentação do Angular.
- `apps/web` com o Angular CLI 22: standalone, zoneless, SCSS, roteamento, sem SSR, Vitest. TypeScript em `strict`.
- `packages/shared` em TypeScript puro, com Vitest. Ainda não tem função. O primeiro teste de verdade chega na T1.2.
- ESLint com `angular-eslint`, zero aviso.
- Prettier no código (`.ts`, `.html`, `.scss`, `.json`, `.yml`, `.mjs`). Os `.md` ficam no `.prettierignore`, para o
  Prettier não reescrever as tabelas do plano e das regras.
- Stylelint no `.scss` de componente, barrando hex, `px` de espaçamento e `font-family` soltos. O valor vem de
  `var(--ckm-*)`. O `tokens.css` fica fora dessa regra, porque é onde os valores moram.
- Os scripts da raiz com os nomes da tabela do `CLAUDE.md`: `lint`, `format:check`, `test`, `build`, `e2e`, `db:start`,
  `db:stop`, `db:reset`, `db:test` e `db:types`. O `build` usa `--base-href /copa-kart-metal/`.
- As ferramentas da fase inteira, com versão fixada no `package.json`: Supabase CLI (`supabase`), `@playwright/test`,
  `@axe-core/playwright`, `@angular/service-worker` e Stylelint. Nada roda com `npx <ferramenta>@latest`.
- As fontes, no próprio app: `@fontsource/oswald` (pesos 500 e 700) e `@fontsource/roboto-condensed` (400 e 700). A
  licença delas é OFL-1.1, liberada pelo dono só para fontes (`.claude/rules/dependencias.md`). Nada de Google Fonts.
- `LICENSE` MIT, com o titular Douglasproglima e o ano de 2026.

Pronto quando:

- Num worktree limpo (sem branch), `npm ci`, `npm run lint`, `npm run format:check`, `npm test` e `npm run build`
  passam. A PR traz a saída de cada um.
- Cada pacote novo aparece na PR com a licença e o motivo, e o `npm audit --audit-level=high` sai limpo
  (`.claude/rules/dependencias.md`).
- Um `.scss` de componente com `color: #fff` faz o `npm run lint` falhar. A PR mostra o vermelho e depois o verde, com o
  arquivo removido.

## T0.2 · chore(db): o Supabase local

Toca: `supabase/config.jsonc` (o formato do Supabase CLI 3.7.0), `supabase/tests/**`, `supabase/seed.sql` (vazio por
enquanto), `packages/shared/src/database.types.ts`.

- `npx supabase init`, com o `project_id` `copa-kart-metal`. Os volumes do Docker levam esse nome, e a limpeza só toca
  neles (`.claude/rules/limpeza.md`).
- O teste pgTAP genérico: toda tabela do schema `public` tem RLS ligada. Com zero tabela, ele passa. Os outros dois
  testes obrigatórios do `.claude/rules/supabase.md` nascem com a primeira tabela, na T1.1.
- `npm run db:types` gera `packages/shared/src/database.types.ts` já formatado, para o CI comparar sem ruído.

Pronto quando:

- `npm run db:start`, `npm run db:reset`, `npm run db:test` e `npm run db:stop` rodam sem erro. A PR traz a saída.
- Rodar `npm run db:types` duas vezes seguidas não deixa diferença no `git status`.
- O teste de RLS falha com uma tabela sem RLS, criada só para a prova e apagada em seguida. A PR mostra o vermelho e o
  verde.

## T0.4 · feat(web): a tela vazia publicável

Toca: `apps/web/src/**`, `apps/web/public/**`, `apps/web/ngsw-config.json`, `apps/web/angular.json` (ou o `angular.json`
da raiz, onde o CLI criar), `apps/web/e2e/**`, `playwright.config.ts`, `scripts/serve-pages.mjs`,
`scripts/generate-icons.mjs`.

O tema:

- `docs/plano/apoio/tokens.css` vai para `apps/web/src/styles/tokens.css`, **sem os comentários** (regra de ouro do
  `CLAUDE.md`). Os valores não mudam. Um tema só, escuro.
- A tela mostra o cabeçalho com o wordmark e um texto curto do que o app é. Ela não chama o Supabase. O wordmark é um
  quadrado quadriculado com borda `--ckm-primary` e "COPA KART **METAL**" em caixa alta, com "METAL" em `--ckm-primary`.
- Uma rota coringa leva qualquer caminho para essa tela. É o que deixa provar a rota funda.
- As fontes vêm do `@fontsource`, só com os pesos que o `tokens.css` usa. Os arquivos de fonte entram nos `assetGroups`
  do service worker em `prefetch`, para abrir sem internet. O `index.html` não tem link para o Google Fonts.

O PWA (`.claude/rules/pwa-github-pages.md`):

- `manifest.webmanifest` com `name` "Copa Kart Metal" (sem ano, porque o app serve a outras temporadas), `short_name`
  "Kart Metal", `lang` "pt-BR", `display` "standalone", `orientation` "portrait", `start_url` e `scope` "./", e
  `theme_color` e `background_color` iguais a `--ckm-bg-canvas`. O manifesto do `DESIGN_SYSTEM.md` §7.2 traz
  `start_url: "/"`, e não vale.
- Ícones em `apps/web/public/icons/`, gerados por `scripts/generate-icons.mjs` a partir dos JPG de
  `docs/plano/apoio/icones/`:
  - `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` e `apple-touch-icon.png` (180 px), da arte do ícone;
  - `favicon-32.png`, do monograma.
  - Atualizado em 20/12/2026: o `icon-maskable-512.png` não sai mais do script. Ele foi otimizado na #125, de 427 KB
    para 94 KB, e desde o T2 (#132) o `npm run icons` não o regrava: só confere que ele tem até 100 KB.
- Os JPG de origem trazem metadados C2PA. Os PNG saem sem nenhum metadado: o script reescreve a imagem. O script pode
  usar o Playwright, que já está instalado. Se usar outro pacote, ele entra pela T0.1 ou passa pelo `dependencias.md`.
- `favicon.svg` em `apps/web/public/`, sem o comentário e sem o bloco `<metadata>` (C2PA). Com isso ele cai de 8.372
  bytes para menos de 2 KB, que é a meta do design system.
- `index.html`: `lang="pt-BR"`, `viewport-fit=cover`, `theme-color`, `apple-touch-icon`, `apple-mobile-web-app-title`, a
  cor da barra de status e os dois favicons.
- `@angular/service-worker` registrado só no build de produção. Nesta fase o `ngsw-config.json` tem só os `assetGroups`.
  O `dataGroup` do Supabase entra na T2.1.
- O `build` copia o `index.html` para `404.html` e cria o `.nojekyll`.

O e2e (`.claude/rules/testes.md`):

- `scripts/serve-pages.mjs` serve o `dist` sob `/copa-kart-metal/` e responde com o `404.html` quando o arquivo não
  existe, como o GitHub Pages. Pode ser um servidor de poucas linhas em Node, sem pacote novo.
- `playwright.config.ts` com os projetos `android` (Pixel 7, Chromium) e `iphone` (iPhone 15, WebKit), e o `webServer`
  apontando para esse script.
- Os testes cobrem quatro coisas:
  - a tela abre em `/copa-kart-metal/`;
  - a rota funda `/copa-kart-metal/classificacao` abre a mesma tela;
  - o manifesto carrega com `start_url` e `scope` relativos;
  - o service worker fica ativo, só no projeto `android`.
- O axe roda em 390x844, e contraste ou violação `critical` reprovam.

Pronto quando:

- `npm run build` gera o `dist` com `<base href="/copa-kart-metal/">`, o `404.html` idêntico ao `index.html` e o
  `.nojekyll`. A PR mostra o `ls` e o `diff`.
- `npm run e2e` passa nos dois projetos. A PR traz a saída e um print em 390x844 de cada projeto.
- Cada ícone tem o tamanho certo, conferido pelo script. Nenhum PNG tem os bytes `c2pa`, `jumb` ou `Exif`. A PR traz uma
  tabela com nome, dimensão e peso de cada ícone e do `favicon.svg`.
- O `tokens.css` e todo arquivo novo estão sem comentário.
- O e2e confere que a página carrega a Oswald e a Roboto Condensed do próprio app (`document.fonts.check`) e que nenhuma
  requisição sai para `fonts.googleapis.com` ou `fonts.gstatic.com`.

## T0.3 · chore(ci): o CI e o Dependabot

Quem faz: o DevOps (`DEVOPS-KART-METAL`, DD-039).

Toca: `.github/workflows/ci.yml`, `.github/dependabot.yml`, `.github/pull_request_template.md`.

- Roda em `pull_request` para `develop` e para `main`.
- `permissions: contents: read` no topo. Um job que precisar de mais pede só o que precisa.
- Actions fixadas por SHA do commit, porque o repositório é público e tag de action se move. Sem comentário no YAML
  (regra de ouro) e sem a versão no `name` do step: o Dependabot troca o SHA e não mexe no `name`, que mentiria depois
  da primeira atualização. O SHA é a versão, e o título da PR do Dependabot diz de qual para qual.
- `concurrency` por branch, cancelando a rodada anterior da mesma PR.
- Os jobs abaixo, com estes nomes. O Orquestrador liga os nomes como checks obrigatórios nos rulesets, então ninguém os
  renomeia sem avisar.

| Job | O que roda |
|---|---|
| `lint` | `npm run lint` |
| `format` | `npm run format:check` |
| `test` | `npm test` |
| `build` | `npm run build` |
| `e2e` | `npx playwright install --with-deps chromium webkit` e `npm run e2e`. O Supabase local sobe aqui a partir da Fase 1, quando o app passa a ler o banco |
| `db-test` | `npm run db:start`, `npm run db:reset` e `npm run db:test` |
| `db-types` | `npm run db:start`, `npm run db:types` e `git diff --exit-code` |
| `audit` | `npm audit --audit-level=high` |

- `.github/dependabot.yml`: `npm` e `github-actions`, semanal, agrupado, `target-branch: develop`.
- `.github/pull_request_template.md` ganha no checklist a linha "Marquei o item desta tarefa no `docs/ROADMAP.md`"
  (`.claude/rules/git-workflow.md`).

Pronto quando:

- A PR da T0.3 roda os oito jobs, e todos ficam verdes. A PR traz o link da rodada.
- Um erro de lint de propósito, num commit que depois sai da branch, deixa o job `lint` vermelho. A PR traz o link da
  rodada vermelha e da verde.
- O Orquestrador confirma que ligou os oito nomes nos rulesets da `develop` e da `main`.

## T0.5 · chore(ci): a publicação no GitHub Pages

Quem faz: o DevOps (`DEVOPS-KART-METAL`, DD-039).

Toca: `.github/workflows/deploy.yml`.

O desenho do workflow, com os jobs `build`, `pages` e `smoke` e a saída de emergência, está no `docs/plano/deploy.md`
e no ADR-0011. O job `migrations` entra depois, na T1.3.

- Roda só em `push` na `main`, que é a release ou o hotfix.
- Usa as actions oficiais do Pages `upload-pages-artifact` e `deploy-pages`, fixadas por SHA. Sem o `configure-pages`:
  o `--base-href` já resolve o caminho, e a action pediria permissão sem uso (`docs/plano/deploy.md`).
- `permissions` mínimas: `pages: write` e `id-token: write`, com `contents: read` para o checkout.
- `concurrency` com o grupo `pages` e sem cancelar o deploy em andamento, para não haver dois deploys juntos.
- No GitHub, o Pages tem a fonte "GitHub Actions". Quem configura é o Orquestrador.

Pronto quando, depois do merge da release `v0.1.0` na `main`:

- O app abre em `https://douglasproglima.github.io/copa-kart-metal/`.
- `https://douglasproglima.github.io/copa-kart-metal/classificacao` abre direto, pelo `404.html`.
- O `manifest.webmanifest`, o `ngsw.json` e o `ngsw-worker.js` respondem 200 sob `/copa-kart-metal/`, e o service worker
  fica ativo no navegador.
- Cada item tem print. Quem confere é o Orquestrador, no app publicado.

## T0.6 · docs: o README da Fase 0

Toca: `README.md`, `docs/images/**`, `scripts/readme-qr.mjs`.

O README é em pt-BR, segue o `.claude/rules/escrita.md` e diz só o que já é verdade. Não tem "em breve" nem TODO. A
estrutura segue a do README do NetApiFlow: badges no topo, o que é e o que não é, começo rápido, seções por assunto e
limitações no fim. O texto é próprio.

O que entra:

- O logo oficial, otimizado em `docs/images/`, com no máximo 150 KB e 512 px, e uma frase do que o app faz. A tarefa
  confere se o fundo cinza do PNG original é transparente. No tema escuro do GitHub, um quadrado cinza destoa.
- Badges reais do shields.io:
  - dinâmicos: o CI (`ci.yml`) e a publicação (`deploy.yml`), com o `badge.svg` do GitHub Actions;
  - estáticos: Angular 22, Supabase, PWA e licença MIT, com link para o `LICENSE`.
- "O que é e o que não é", com o escopo do prompt: quatro telas, sem login e sem tela de edição.
- Um link grande "Abrir o app" e o QR code do endereço. O QR é gerado uma vez por `scripts/readme-qr.mjs` e commitado
  como imagem. Se o script precisar de pacote, ele passa pelo `dependencias.md`.
- "Rodar no seu computador", com os comandos na ordem.
- A estrutura do repositório.
- Testes e publicação, com o fluxo `develop`, release na `main` e o Pages.
- Privacidade: o app mostra só o apelido, e o repositório é público.
- As limitações que já são verdade nesta fase.
- Sem nome real de amigo em lugar nenhum, nem em "Créditos". O texto dos Créditos vai ao dono antes do merge.

Pronto quando:

- Os comandos do README, colados na ordem num worktree limpo (sem branch), funcionam. A PR traz a saída.
- O README renderizado na branch, no GitHub, foi conferido: imagens, badges e links sem 404. A PR traz o print.
- O logo de `docs/images/` tem 150 KB ou menos. A PR mostra o peso.

## Ações fora do código

- **Dono:** criar o projeto de produção no Supabase até o fim desta fase. O Orquestrador avisa. Nenhum esquema vai para
  lá nesta fase.
- **Orquestrador:** ligar os checks da T0.3 nos rulesets, ligar a fonte do Pages e abrir a release `v0.1.0`, com o ok do
  dono.
- **Dono, depois da `v0.1.0`:** o roteiro do `.claude/rules/testes.md` nos passos que já fazem sentido, que são instalar
  e abrir pelo ícone no Android e no iPhone. Sem internet e versão nova se provam na Fase 2, quando há dado e há o
  aviso.

## O que não entra nesta fase

- A configuração do Supabase no app (URL e chave publicável). Ela entra na T2.1, com:
  - um arquivo de ambiente por configuração de build;
  - `development` e uma configuração `e2e` apontando para o Supabase local;
  - `production` apontando para o projeto de produção.
  A configuração `e2e` é igual à de produção, mas com o banco local, porque teste nunca aponta para produção. A chave
  publicável fica no código, por desenho, e a chave secreta nunca entra no repositório.
- O banco, a apuração e o keep-alive: Fase 1.

## A fase fecha quando

- As seis tarefas estão mergeadas na `develop`, cada uma com o próprio "Pronto quando" conferido pelo Orquestrador.
- A release `v0.1.0` está na `main`, com tag e GitHub Release, e o "Pronto quando" da T0.5 está conferido no app
  publicado.
- O Planejador removeu de `docs/plano/apoio/` as cópias que já chegaram ao destino.
