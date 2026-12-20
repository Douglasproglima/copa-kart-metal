# Plano do deploy e da integração com o GitHub e o Supabase

Escrito pela sessão DevOps (DD-039) em 19/12/2026. Estado: decidido. O dono aprovou os cinco pontos da última seção
na conversa, em 19/12/2026. O rascunho do ADR-0011 está no fim, e o Planejador o registra em `docs/adr/`.

Este plano cobre as tarefas T0.3, T0.5, T1.3 e T1.4 e o job `e2e` com o banco, que vem antes da T2.1. O detalhe de cada
tarefa continua no plano da fase. Onde este plano muda uma tarefa, ele diz qual.

## As fontes

Lidas em 19/12/2026. Cada número deste plano vem de uma delas.

| Assunto | Fonte |
|---|---|
| Integração do Supabase com o GitHub | `supabase.com/docs/guides/deployment/branching/github-integration` e `.../deployment/branching` |
| Branching só no Pro, pausa do Free em 1 semana | `supabase.com/pricing` |
| Migrations pelo GitHub Actions | `supabase.com/docs/guides/deployment/managing-environments` |
| Conexão do CI ao banco: o direto é só IPv6 no Free, o pooler é IPv4 | `supabase.com/docs/guides/database/connecting-to-postgres` e `.../platform/ipv4-address` |
| Chave publicável no cabeçalho `apikey` | `supabase.com/docs/guides/api/api-keys` |
| Opções do CLI | `npx supabase <comando> --help` na versão fixada, a 3.7.0 |
| Workflow agendado desligado em 60 dias | `docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows` |
| Agendamento só na branch padrão, com atraso na virada da hora | `docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows` |
| Environments, revisor obrigatório e secrets do environment | `docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments` |
| Pages por workflow | `docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages` |
| Actions fixadas por SHA, fork sem secret | `docs.github.com/en/actions/reference/security/secure-use` |
| Cache do `setup-node` | `github.com/actions/setup-node`, README |
| Saída de emergência do service worker | `angular.dev/ecosystem/service-workers/devops` |

## O fluxo de ponta a ponta

```text
branch da tarefa ──PR──▶ develop ──────────PR de release──────────▶ main
                  │                  │                           │
             ci.yml: 8 jobs     ci.yml: 8 jobs              deploy.yml
                                ok do dono na conversa      build ─▶ migrations ─▶ pages ─▶ smoke
                                                                     (o dono aprova
                                                                      no GitHub)
```

1. Toda PR para a `develop` ou para a `main` roda o `ci.yml`. Os oito jobs são checks obrigatórios nos rulesets.
2. A release é a PR da `develop` para a `main`. O dono dá o ok na conversa, e o Orquestrador faz o merge commit.
3. O push na `main` dispara o `deploy.yml`, que faz quatro coisas, nesta ordem:
   - `build`: `npm ci`, `npm run build` e o artefato do Pages;
   - `migrations`: só quando a release traz arquivo novo em `supabase/migrations/`. Espera a aprovação do dono no
     Environment `supabase-production`, confere o banco e aplica;
   - `pages`: publica o artefato. Roda depois das migrations, porque o app novo pode precisar da coluna nova;
   - `smoke`: confere que o endereço publicado responde.
4. Se as migrations falharem, o Pages não publica. O app no ar continua o da release anterior, e o banco não mudou.

Um arquivo só faz as duas publicações. É o que garante a ordem: banco antes do app. Por isso o plano chama o workflow de
`deploy.yml`, e não de `pages.yml`.

### Migration que muda o que o app lê

O app no ar e o banco novo convivem por alguns minutos, e o celular com cache convive por dias. A regra:

- Migration que só acrescenta (tabela, coluna com valor padrão, índice) vai numa release só.
- Migration que remove ou renomeia vai em duas. Na primeira release, o app para de usar a coluna. Na seguinte, a
  migration a remove. Com o dump antes (seção "A trava da produção").
- O app que pede uma coluna que a produção ainda não tem não abre com os dados ao vivo. Medido em 20/12/2026, com a
  `develop` em 06887f0 e a produção sem a `first_name`:
  - o `GET drivers?select=id,nickname,first_name,draw_order` deu HTTP 400, com `column drivers.first_name does not
    exist` (código 42703);
  - o app desistiu das outras leituras e mostrou a cópia do site (ADR-0012), com o aviso "Mostrando os dados de
    20/12, às 12h12";
  - nada quebrou, mas todo mundo viu os dados da cópia.
- Na release, a ordem do `deploy.yml` evita isso: o `pages` tem `needs: [build, migrations]`. O risco é publicar na
  `main` um app que lê a coluna nova sem a migration dela. Por isso, hotfix que muda o `select` de uma leitura espera
  a migration que cria a coluna, e as duas vão juntas.
- O `smoke` confere só que o endereço publicado responde. Ele não lê o banco, e não pega esse caso.

## O CI (T0.3)

`.github/workflows/ci.yml`, em `pull_request` para `develop` e `main`. Roda também nas PRs do Dependabot.

O que vale para todos os jobs:

- `runs-on: ubuntu-24.04`, fixo, e não `ubuntu-latest`, para a imagem não trocar sem aviso.
- `permissions: contents: read` no topo. Nenhum job do CI usa secret.
- `concurrency` com o grupo `${{ github.workflow }}-${{ github.head_ref }}` e `cancel-in-progress: true`.
- `actions/checkout` com `persist-credentials: false`. O job não precisa do token depois do checkout.
- A instalação mora numa action local, `.github/actions/install-dependencies`: o `actions/setup-node` com
  `node-version-file: .nvmrc` e `cache: npm`, e o `npm ci`. Sete jobs do CI e o `build` do `deploy.yml` usam a mesma.
  Action local não precisa de SHA: ela vem do próprio commit.
- O SHA é a versão. O `name` do step não leva a versão da action, porque o Dependabot troca o SHA e não mexe no
  `name`, e a versão escrita ficaria errada depois do primeiro bump. A versão nova aparece no título da PR do
  Dependabot.
- `timeout-minutes` em cada job, com o tempo medido na T0.3 somado de uma folga.
- O Supabase CLI roda pelo `npx supabase`, na versão do `package.json`. Não entra a action `supabase/setup-cli`.

Os oito jobs, com os nomes que o Orquestrador liga nos rulesets:

| Job | Passos depois do `npm ci` | Observação |
|---|---|---|
| `lint` | `npm run lint` | |
| `format` | `npm run format:check` | |
| `test` | `npm test` | |
| `build` | `npm run build` | Confere que o `dist` tem `404.html` e `.nojekyll` |
| `e2e` | Navegadores do Playwright, `npm run db:start`, `npm run db:reset` e `npm run e2e` | O banco entrou antes da T2.1 |
| `db-test` | `npm run db:start`, `npm run db:reset` e `npm run db:test` | |
| `db-types` | `npm run db:start`, `npm run db:types` e `git diff --exit-code` | |
| `audit` | `npm audit --audit-level=high` | Sem `npm ci`: o audit lê só o `package-lock.json` |

O `ci.yml` só entra depois da T0.2 mergeada. Sem a pasta `supabase/`, o `db-test` e o `db-types` não teriam o que rodar.

### PR só de documentação

Pedido do dono: a PR que só muda documentação não roda os oito jobs. O job `changes` roda primeiro e diz se a PR mexe
em algo além de documentação. Os oito têm `needs: changes` e só pulam quando ele diz que não.

- O `changes` faz `git diff --name-only HEAD^1 HEAD` no merge commit da PR, com `fetch-depth: 2`. O primeiro pai é a
  ponta da base, então a lista é o que a PR traz. Sem action de terceiro.
- Conta como documentação: `*.md` em qualquer pasta, `docs/**` e o `LICENSE`. Não conta nada de `.github/**` nem de
  `.githooks/**`, nem qualquer `.json`, `.yml`, `.yaml` ou `.ts`, mesmo dentro de `docs/`. Qualquer outro arquivo
  também roda os oito.
- O `if` dos oito é `!cancelled() && needs.changes.outputs.code != 'false'`. Se o `changes` falhar, a saída fica vazia,
  e os oito rodam. Sem o `!cancelled()`, um `changes` com falha pularia os oito, e pulado conta como verde.
- Sem `paths-ignore` no `on:`. A documentação do GitHub diz que, com o workflow pulado por filtro de caminho, os
  checks ficam "Pending" e travam a PR. Já o job pulado por `if`: "A job that is skipped will report its status as
  "Success". It will not prevent a pull request from merging, even if it is a required check"
  (`using-conditions-to-control-job-execution`).

A prova rodou em duas PRs de teste, fechadas sem merge, contra a branch do CI, com um gatilho temporário para o diff
ter só o arquivo de teste:

| PR | O que mudou | Resultado |
|---|---|---|
| #68 (run 50543911110) | `docs/plano/achados.md` | "Runs the checks: false", os oito `skipped` |
| #69 (run 50543915060) | `packages/shared/src/probe-ci-changes.ts` | "Runs the checks: true", os oito `success` |

O merge liberado com os checks obrigatórios do ruleset só se vê numa PR contra a `develop`. A prova é a primeira PR só
de documentação depois do merge, com o `mergeStateStatus` `CLEAN` e os oito `skipped`.

### O cache e o tempo

O `npm ci` leva uns 8 minutos na máquina do dono, segundo o Orquestrador. No runner `ubuntu-24.04`, a T0.3 mediu, em
19/12/2026:

| Passo | Sem cache (run 50513095944) | Com cache (run 50513677552) |
|---|---|---|
| Instalação (`setup-node` e `npm ci`), por job | 8 a 13 s | 9 a 15 s |
| Navegadores do Playwright | 43 s, tudo | 43 s, só as bibliotecas do sistema, com os navegadores do cache |
| `npm run db:start` | 41 a 46 s | não medido de novo |
| Job mais lento, o `e2e` | 80 s | 83 s |

O que ficou, pela medida:

1. `cache: npm` do `setup-node`. Ele guarda o cache global do npm, com o hash do `package-lock.json` na chave, e não o
   `node_modules` (README do `setup-node`). Custa uma linha.
2. Sem o cache do `node_modules`. A regra era cachear se a instalação passasse de 3 minutos, e ela leva menos de 15 s.
3. Sem o cache dos navegadores. Com ele, as bibliotecas do sistema ainda levam os mesmos 43 s, e o job não ganha nada.
   Saíram o `actions/cache` e dois passos condicionais.
4. O `db:start` fica como está. O `config.jsonc` da T0.2 já desliga o auth, o realtime, o storage e o resto que os
   testes não usam.

Os oito jobs rodam em paralelo. O tempo da PR é o do job mais lento, perto de 1 min 30 s, e não a soma.

### O e2e com o banco

A partir da T2.1, o app lê o Supabase. O job `e2e` roda `npm run db:start` e `npm run db:reset` depois dos navegadores
e antes do `npm run e2e`. Entrou antes da T2.1, para ela já nascer com o banco no CI. A configuração `e2e` do app, que
aponta para o banco local nas portas da T0.2, é da T2.1. Teste nunca aponta para a produção.

## O Dependabot (T0.3)

O dono decidiu em 19/12/2026 que a PR do Dependabot é só um aviso (DD-049, `.claude/rules/dependencias.md`). O commit
do bot sai com o autor `dependabot[bot]`, e a regra de ouro aceita só a conta Douglasproglima. O fluxo:

1. O Dependabot abre a PR de aviso, e o CI roda nela. O vermelho já diz se a atualização quebra algo.
2. O Orquestrador passa a atualização a quem é dono do arquivo: npm ao Desenvolvedor, GitHub Actions ao DevOps.
3. Quem recebe refaz a atualização numa branch `chore/<nome>`, com a conta do dono, e a PR cita a do bot pelo número.
4. Depois do merge da refeita, o Orquestrador fecha a do bot sem merge, com um comentário que aponta a refeita.
5. Os alertas de segurança do Dependabot continuam ligados, e as PRs de segurança seguem o mesmo fluxo.

O `.github/dependabot.yml`:

- `npm` na raiz, que tem o único `package-lock.json`, e `github-actions`. Os dois toda segunda às 06:00 de Brasília, com
  `target-branch: develop`.
- Um grupo para as atualizações `minor` e `patch` de cada ecossistema. O aviso da semana é uma PR só.
- A versão principal fica fora do grupo e vem num aviso próprio (`.claude/rules/dependencias.md`).
- O que é preso à versão do Angular não gera aviso, porque só muda junto com ele, pelo `ng update`. A lista sai dos
  `peerDependencies` do Angular 22 e do `angular-eslint` 22, lidos com `npm view` em 19/12/2026:

| Pacote | Aviso ignorado | O que o Angular 22 aceita |
|---|---|---|
| `@angular/*` e `angular-eslint` | major | Só pelo `ng update` |
| `typescript` | major e minor | `>=6.0 <6.1`, no `@angular/build` e no `@angular/compiler-cli`. Até a 6.1 quebra |
| `typescript-eslint` | major | `^8.0.0`, no `angular-eslint` |
| `eslint` e `@eslint/js` | major | `^9.0.0 \|\| ^10.0.0`, no `angular-eslint`. O `@eslint/js` segue o `eslint` |
| `vitest` | major | `^4.0.8 \|\| ^5.0.0`, no `@angular/build` |
| `rxjs` | major | `^6.5.3 \|\| ^7.4.0`, no `@angular/core` |

- O aviso da PR #32 (o `typescript` de 6.0.3 para 7.0.2) é o motivo da lista. A cada `ng update`, a lista se confere de
  novo contra os `peerDependencies` da versão nova.
- `open-pull-requests-limit` de 3 no npm e de 1 nas actions. Aviso parado não precisa se acumular.
- `rebase-strategy: disabled`. O bot não atualiza o aviso a cada merge na `develop`, e o CI não roda de novo à toa.
- Sem `commit-message`: o commit do bot nunca entra no histórico.
- As PRs do Dependabot não recebem secret. O CI não usa nenhum.

## A publicação no GitHub Pages (T0.5)

`.github/workflows/deploy.yml`, em `push` na `main` e em `workflow_dispatch`, que serve para publicar de novo a mesma
`main` e para a saída de emergência.

- `permissions: {}` no topo. Cada job pede o seu:
  - `build`: `contents: read`;
  - `pages`: `pages: write` e `id-token: write`, o mínimo da documentação do Pages;
  - `smoke`: nenhum.
- `concurrency` com o grupo `deploy` e `cancel-in-progress: false`. Dois deploys nunca rodam juntos, e o que está em
  andamento termina.
- As actions oficiais: `actions/upload-pages-artifact` com `path: dist`, e `actions/deploy-pages` no Environment
  `github-pages`. Todas fixadas por SHA. O GitHub recusa action sem SHA completo: o Orquestrador ligou o
  `sha_pinning_required`.
- Sem o `actions/configure-pages`, que o plano da Fase 0 cita. Ele descobre o caminho base para geradores de site, como
  o Next e o Nuxt. O build do Angular já recebe o `--base-href /copa-kart-metal/`, e a action pediria a permissão de
  ler a configuração do Pages sem uso.
- O job `smoke`, depois do `pages`, faz `curl` e falha se algum não responder 200:
  - `https://douglasproglima.github.io/copa-kart-metal/`;
  - o `manifest.webmanifest`, o `ngsw.json` e o `ngsw-worker.js`, sob `/copa-kart-metal/`.
  A rota funda (`/copa-kart-metal/classificacao`) responde 404 com o conteúdo do `404.html`, porque é assim que o Pages
  serve. O `smoke` confere o conteúdo dela, não o código.

### O que o Orquestrador acerta no GitHub antes da primeira release

O Environment `github-pages` nasce quando o Pages é ligado. A documentação recomenda deixar só a branch padrão publicar
nele. Aqui a branch padrão é a `develop`, e quem publica é a `main`. Em Settings, Environments, `github-pages`,
"Deployment branches and tags": só `main`. Sem isso, o deploy da `main` é recusado, ou a `develop` passa a poder
publicar.

### Pronto quando

O "Pronto quando" da T0.5 no plano da Fase 0 continua valendo e só se confere depois da release `v0.1.0`. A PR da T0.5
entra na `develop` antes, com o "Pronto quando" pendente. O item do roadmap só fica `[x]` com a release no ar e conferida.

## As migrations na produção (T1.3)

### O que a documentação diz da integração nativa

O dono conectou a integração do Supabase com o GitHub. O que ela faz, segundo a documentação lida:

- O deploy direto do GitHub para a produção existe em qualquer plano, o Free incluído.
- O branching, com um banco de prévia para cada PR, é só do Pro. O painel do projeto mostra o mesmo aviso.
- Com o "Deploy to production" ligado, cada push ou merge na production branch aplica as migrations novas. Também publica
  as Edge Functions e os buckets declarados no `config.toml`. O seed e o resto do `config.toml` ficam de fora, a não ser
  com uma entrada `remotes`.
- A documentação não diz qual é a production branch padrão, nem se o botão já vem ligado. Não fala de aprovação antes
  do deploy.

O ponto de partida, pelo print do dono em 19/12/2026, em Project Settings, Integrations:

- integração conectada ao `Douglasproglima/copa-kart-metal`, com o "Working directory" igual a `.`;
- "Deploy to production" desligado, com a production branch vazia;
- "Automatic branching" e "Supabase changes only" desligados e travados, porque o branching só existe no Pro.

Nesse estado, nada é aplicado sozinho na produção.

### Os dois caminhos

| | (a) Integração nativa, production branch `main` | (b) Workflow do GitHub com Environment |
|---|---|---|
| Trava do dono | Só o ok da release na conversa. O merge aplica a migration sem outra confirmação | O ok da release, e de novo a aprovação no Environment `supabase-production`, que mostra o que vai rodar |
| Conferir o banco antes | Não confere. Uma mudança feita pelo painel aparece só como erro, ou passa sem ninguém ver | `npx supabase db diff` contra a produção. Se sair diferente, o job para antes do push |
| Dump antes de migration destrutiva | Não existe | O job para se a migration apaga, e só segue depois do dump do dono |
| Ordem com o app | Independente. O Pages pode publicar o app novo antes do banco mudar | Migrations primeiro, Pages depois, no mesmo workflow |
| Rastreabilidade | O histórico fica no painel do Supabase | A rodada do Actions, ligada ao commit, e o histórico de deploys do Environment |
| Segredo no GitHub | Nenhum | Um: a URL do banco com a senha, só no Environment, só para a `main` |
| O que mais publica | Buckets e funções do `config.toml` | Só as migrations |

### A recomendação: (b)

O caminho (b) é o único que cumpre as regras do `.claude/rules/supabase.md`:

- o dono confirma antes;
- o `db diff` roda antes do push;
- o dump sai antes de apagar.

O custo dele é um secret no GitHub, guardado no Environment, que só a `main` alcança e só depois da aprovação do dono.

O caminho (b) não depende da integração nativa. O workflow fala com o banco pela URL do pooler, sem passar por ela.
Por isso ela pode ser desconectada. O plano recomenda ao dono:

- clicar em "Disable integration", em Project Settings, Integrations;
- remover o app do Supabase do repositório, em Settings, GitHub Apps.

Um app com acesso ao repositório e sem função é permissão sobrando. Se o dono preferir deixá-la conectada, o "Deploy to
production" continua desligado.

### O job `migrations`

Entra no `deploy.yml` pela T1.3, entre o `build` e o `pages`.

1. O `build` confere se o push trouxe arquivo novo em `supabase/migrations/`, comparando `github.event.before` com o
   commit. Se não trouxe, o `migrations` é pulado sem pedir aprovação, e o `pages` segue. No `workflow_dispatch`, o
   `migrations` roda com a entrada `apply_migrations` ou com a `dump_done` (seção "Rodar o `migrations` à mão").
2. O `migrations` roda no Environment `supabase-production`, que espera o dono aprovar.
3. Os passos, com o Supabase CLI do `package.json` e `--remote="$PRODUCTION_DB_URL"`, que é o secret com
   `?sslmode=require` no fim (item 6):
   - o secret existe e não tem `?`, e a senha dele entra no `::add-mask::`, para não aparecer sozinha num log;
   - `npx supabase migration list --remote=...`, para a rodada mostrar o que já está lá e o que é novo;
   - `npx supabase db push --dry-run --remote=...`, para mostrar o que vai rodar;
   - `npx supabase db diff --remote=...`, só com as migrations que a produção já tem (abaixo). Saída com qualquer SQL
     para o job. Alguém mexeu no esquema pelo painel, e quem resolve é o dono;
   - a trava de migration destrutiva (abaixo);
   - `npx supabase db push --remote=... --yes`.
4. O `--remote=<url>` dispensa o `link` e o token de acesso da conta. Pelo `--help` da 3.7.0, as permissões de token só
   se aplicam ao `--remote` sem URL. O `--linked` e o `--db-url` estão obsoletos na versão 3 e saem na 4.
5. O `db diff` cria um banco de sombra no Docker. O runner `ubuntu-24.04` tem Docker.
6. A conexão com a produção exige TLS pelo `sslmode=require` **na URL**, e não pelo `PGSSLMODE`. Medido com o CLI
   3.7.0:
   - sem nenhum dos dois, o CLI aceita conexão sem TLS e só avisa;
   - com o `?sslmode=require` na URL, recusa o servidor sem TLS, com exit 1 e sem a senha na mensagem, e aceita o
     servidor com TLS;
   - o `PGSSLMODE=require` no env do job vale para **toda** conexão do CLI, inclusive a do banco de sombra local
     (`127.0.0.1`), que não tem TLS. Foi o que derrubou o `migrations` da `v0.2.0` (run 50531525436) no passo do diff,
     antes de aplicar qualquer coisa. A seção "O hotfix da `v0.2.0`" conta o caso.
7. O `pages` roda se o `build` passou e o `migrations` passou ou foi pulado. O `smoke`, se o `pages` passou. Sem isso,
   o GitHub pula o `pages` toda vez que o `migrations` é pulado. Se o dono recusar a aprovação, o `migrations` falha, e
   o app novo não publica.

### O `db diff` antes do push, o que se mediu

Medido em 19/12/2026, com o CLI 3.7.0, contra um Postgres descartável na imagem do Supabase, no lugar da produção:

- O banco de sombra recebe **todas** as migrations locais, as pendentes inclusive. Com uma migration nova, o diff contra
  a produção sai com um `DROP TABLE` da tabela nova. Rodado como estava no plano, o job pararia em toda release com
  migration.
- Por isso o job monta uma pasta com o `config.jsonc` do projeto e só as migrations que o `migration list` diz que a
  produção já tem, e roda o `db diff --workdir` nela. Com a produção em dia, o diff sai vazio. Com uma tabela criada
  pelo painel, sai o `CREATE TABLE` dela.
- O `db diff` sai com exit 0 nos dois casos. O job lê o campo `diff` do JSON que o CLI escreve na última linha.
- O banco de sombra só tem o schema `storage` com o storage ligado na config. Com ele desligado, a migration da T1.1
  falha no `insert into storage.buckets`. O `config.jsonc` do projeto o liga.
- Nesta máquina, o banco de sombra às vezes não fica pronto a tempo, e o CLI sai sem JSON. O job para antes do push,
  porque o `jq -e` falha. Para repetir: "Re-run failed jobs", que pede a aprovação do dono de novo.

### A trava de migration destrutiva

- O job procura `drop table`, `drop column`, `drop schema`, `truncate` e `delete from`, sem diferenciar maiúscula, nas
  migrations que o `db push --dry-run` lista como pendentes. É a lista exata do que o push vai aplicar, também no
  `workflow_dispatch`. Se achar, ele para antes do push e diz qual arquivo e qual linha.
- A trava falha fechada: se o `grep` não conseguir ler um arquivo, o job para. Um `if grep` simples trataria o erro como
  "não achou" e deixaria passar, o que se viu num teste.
- O dono faz o dump na máquina dele: `npx supabase db dump --data-only --remote=<url> -f <arquivo fora do repositório>`.
- Depois, o Orquestrador roda o `deploy.yml` pelo `workflow_dispatch` com a entrada `dump_done: true`, e o dono aprova
  de novo no Environment. O `dump_done` é o único jeito de desligar a trava.
- O dump nunca vira artefato do Actions. Num repositório público, quem tem leitura do repositório baixa os artefatos.

### Rodar o `migrations` à mão

Quando um push na `main` já passou sem aplicar a migration, como depois de um hotfix do próprio workflow, o push
seguinte não traz migration nova, e o `build` pula o `migrations`. O "Re-run failed jobs" também não serve, porque
repete a rodada com o workflow do commit antigo. O caminho:

`gh workflow run deploy.yml --ref main -f apply_migrations=true`

O `migrations` roda com a trava destrutiva ligada, e o dono aprova no Environment, como numa release. O `pages`
publica de novo a mesma versão.

Quando a produção já tem o que uma migration cria, como as peças do hotfix 3, a migration é marcada como aplicada sem
rodar:

`gh workflow run deploy.yml --ref main -f repair_applied=<versão>`

A versão precisa ser a pendente mais antiga. O job só marca se a produção bater com ela, e depois aplica as pendentes
seguintes, com a mesma trava e a mesma aprovação.

### O hotfix da `v0.2.0`

Em 19/12/2026, o `migrations` da `v0.2.0` (run 50531525436) parou no passo do diff com `tls error (The server does
not support SSL connections)` em `host=127.0.0.1`. Os passos do `migration list` e do `--dry-run`, que falam só com
a produção, tinham passado com TLS. O banco não mudou, o `pages` e o `smoke` foram pulados, e o app no ar continuou o
da `v0.1.0`.

- A causa: o `PGSSLMODE=require` no env do job (item 6 da seção "O job `migrations`"). Na prova local da T1.3, o falso
  remoto não tinha TLS, e o teste rodou com `PGSSLMODE=disable`. O caso não foi exercitado.
- A prova do hotfix usou um falso remoto **com** TLS, na imagem do Supabase, e o banco de sombra sem TLS, como no CI.
  Com o `deploy.yml` da `main`, o passo do diff falhou com a mesma mensagem. Com o do hotfix, o diff saiu vazio e o
  push aplicou.
- Depois do merge do hotfix, o `migrations` roda pelo `apply_migrations`, e a tag é a `v0.2.1`. A `v0.2.0` fica sem
  tag.

O `apply_migrations` (run 50533906093) passou do TLS e parou de novo no passo do diff, com o exit 4 do `jq -e` ("no
valid result was ever produced"). Nada foi aplicado. Duas diferenças entre o runner e a máquina onde se testou:

- **O formato da saída do CLI.** O CLI 3.7.0 tem `--agent` (padrão `auto`) e `--output-format` (padrão `text`). Dentro
  de um agente de IA, com `AI_AGENT` ou `CLAUDECODE` no ambiente, o `auto` liga o modo agente e a saída sai em JSON. No
  runner, sai texto. Todos os testes tinham rodado dentro do Claude Code. O job agora passa `--agent no
  --output-format json` aos comandos cujo resultado ele lê, e `--agent no` ao push.
- **O shell.** Sem `shell`, o GitHub roda o passo com `bash -e {0}`, sem `pipefail`. Com `shell: bash`, roda com
  `bash --noprofile --norc -eo pipefail {0}` (documentação do `workflow-syntax`). Sem `pipefail`, um CLI que falha no
  meio de `npx ... | tail | tee` não derruba o passo. O job agora tem `defaults.run.shell: bash`.

A prova do segundo hotfix rodou no próprio runner (run 50535376211), numa sonda temporária que saiu da branch antes do
merge. Ela roda os passos do `migrations` tirados do YAML, sem as variáveis de agente e com o shell que o YAML define,
contra a imagem do Supabase com TLS:

- com o `deploy.yml` da `main` (d46a3d8): o mesmo exit 4 da produção;
- com o do hotfix: o diff vazio, a trava liberada e o push aplicado;
- com o shell do job, um CLI que falha no meio do pipe derruba o passo. Só com `bash -e`, o mesmo pipe passa.

A lição para o que vier: o que se prova fora do runner precisa rodar sem as variáveis de agente e com o mesmo shell. O
que depende do runner se prova no runner.

### O hotfix 3: o `ensure_rls` da produção

O `apply_migrations` seguinte (run 50536214257) passou do TLS e do JSON, e parou na trava de drift. Nada foi aplicado.
O diff impresso mostrou duas peças na produção que nenhuma migration nossa cria:

- a função `public.rls_auto_enable()`, `security definer`, que liga a RLS em cada tabela nova do `public`;
- o event trigger `ensure_rls`, em `ddl_command_end`, que chama a função a cada `CREATE TABLE`, `CREATE TABLE AS` e
  `SELECT INTO`.

Quem criou as duas não está provado. A documentação de RLS do Supabase diz só "To enable RLS automatically on every
new table, see Event triggers". O dono escolheu trazê-las para as migrations.

- A migration `20261219120000_rls_auto_enable.sql` é cópia byte a byte do diff, com o timestamp anterior ao do
  esquema. Ela traz os GRANTs que o diff mostrou. Um teste pgTAP prova o trigger.
- Uma migration nova não basta. A sombra do diff tem só as migrations que a produção já registrou, e a produção não
  tinha nenhuma: a versão nova ficaria pendente, e o drift continuaria. Por isso a entrada `repair_applied` (seção
  "Rodar o `migrations` à mão").
- O diff conta a versão do `repair_applied` como aplicada. Só com o diff vazio o job roda o `migration repair
  <versão> --status applied --yes`. Se o diff não bater, o job para sem escrever nada, nem o histórico.

O que se mediu, com o CLI 3.7.0:

- O `migration repair` pede `--yes` para alvo remoto. Sem ele, dá `HostedMutationConsentRequiredError`.
- Num banco sem a `supabase_migrations.schema_migrations`, o `repair` cria a tabela e registra a versão.
- O `db diff` ignora objetos do `supabase_admin`. Com as peças desse dono, ele pede `DROP` das duas. O drift da
  produção mostrou `CREATE`, então lá o dono das peças é outro.
- O `enable row level security` que o trigger repete nas nossas tabelas não gera diferença: o diff com todas as
  migrations, depois do push, veio vazio.
- A imagem pura do Postgres do Supabase não tem o schema `storage`, e a produção tem. A "produção" da prova roda antes
  as migrations do storage pela `storage-api:v1.112.4`, como o CLI faz na sombra.

A prova rodou no runner (run 50540004971), numa sonda temporária que saiu da branch antes do merge. A "produção" tinha
TLS, o storage, as duas peças tiradas do diff da produção e nenhuma migration registrada:

- com o `deploy.yml` da `main` (763720f): o dry-run lista as duas migrations, e o diff para com o `CREATE` das peças,
  como na produção;
- com o do hotfix e `repair_applied=20261219120000`: o diff vazio, o `repair`, o dry-run só com o esquema, a trava
  liberada e o push. Depois, as duas versões no histórico, as quatro tabelas com RLS e o diff com todas as migrations
  vazio.

### A rodada real: o esquema na produção

Depois do merge da #63 (53d1edf), o push na `main` traria a migration nova e pararia no drift, sem o `repair`. O
Orquestrador cancelou essa run (50540853820) antes da aprovação e disparou
`gh workflow run deploy.yml --ref main -f repair_applied=20261219120000`, na run 50540925563.

| Job | Início e fim (UTC) | Resultado |
|---|---|---|
| `build` | 21:18:18 a 21:18:46 | success |
| `migrations` | 21:23:45 a 21:24:57, depois da aprovação do dono | success, em 1 min 12 s |
| `pages` | 21:25:00 a 21:25:08 | success |
| `smoke` | 21:25:10 a 21:25:15 | success |

O log do `migrations`, em ordem:

1. O `migration list` mostrou `20261219120000` e `20261219165712` com o `remote` vazio.
2. "Version 20261219120000 is the oldest pending migration".
3. A sombra aplicou a `20261219120000` e deu "No schema changes found".
4. "Repaired migration history: [20261219120000] => applied".
5. O dry-run listou só a `20261219165712_championship_schema.sql`.
6. "No pending migration drops or deletes data".
7. "Applying migration 20261219165712_championship_schema.sql..." e "Finished supabase db push."

A conferência da produção, de fora, com a chave publicável, às 21:25 UTC:

| O quê | Resultado |
|---|---|
| `GET` em `championships`, `drivers`, `stages` e `race_results` | 200 e `[]` |
| O `Date` na resposta 200, com o `Origin` do Pages | Vem, e o `access-control-expose-headers` inclui `Date` |
| `POST` anônimo em `championships` | 401, com o `42501` "permission denied for table championships" |
| `GET` sem `apikey` | 401 |
| Objeto inexistente no `driver-photos`, pela URL pública | "Object not found" (`NoSuchKey`). Um bucket inexistente dá `NoSuchBucket` |
| Upload anônimo no `driver-photos` | Recusado: "new row violates row-level security policy" |

A tabela `supabase_migrations.schema_migrations` não está na API pública. As duas versões no histórico vêm do log do
job: o `repair` registrou a `20261219120000`, e o push aplicou a `20261219165712`. A tag `v0.2.1` está no 53d1edf.

### A primeira migration

O plano da Fase 1 diz que ela não tem release, e que a `main` recebe a Fase 1 junto com a Fase 2. Com o caminho (b),
o esquema só chega à produção por uma release. Duas saídas, para o dono decidir:

- **Uma release `v0.2.0` no fim da Fase 1**, recomendada. Ela leva o esquema pelo `deploy.yml`, e o caminho fica provado
  antes da `v1.0.0`, que vai ao ar perto da Etapa 1, em 16/01/2027. O app publicado não muda para o piloto.
- O primeiro `db push` à mão, pelo dono, como está na T1.3. O `deploy.yml` só seria provado na `v1.0.0`.

Com a `v0.2.0`, a T1.3 muda: ela entrega o job `migrations`, e o "Pronto quando" se confere depois da release.

### A trava contra as próprias sessões

As sessões usam a conta do dono no `gh`. Para o GitHub, quem aprova o Environment e quem fez o merge são a mesma pessoa.
Por isso:

- o "Prevent self-review" do Environment fica desligado, ou ninguém conseguiria aprovar;
- a aprovação é do dono, na tela do GitHub. Sessão nenhuma aprova deploy;
- o Planejador acrescenta ao `.claude/settings.json` a negação de `gh api` com `pending_deployments`, que é a chamada de
  aprovação pela API.

## O keep-alive (T1.4)

`.github/workflows/keep-alive.yml`:

- O Free pausa o projeto depois de 1 semana sem atividade (página de preços do Supabase). O ADR-0005 pede no máximo
  metade disso. O workflow roda **duas vezes por dia**, com `cron: '43 */12 * * *'` (0h43 e 12h43 UTC, 21h43 e 9h43
  em Brasília). O minuto 43 fica longe da virada da hora, onde o GitHub concentra os atrasos. A seção "Por que duas
  leituras" explica.
- `workflow_dispatch` para rodar à mão.
- `permissions: {}`, sem checkout e sem action, em `ubuntu-24.04` fixo. O job roda com `shell: bash`, que dá
  `pipefail`, e com `timeout-minutes: 2`. O job `read-production` tem dois passos:
  - confere que as duas variáveis existem, com uma mensagem clara se faltar uma;
  - faz o `GET ${SUPABASE_URL%/}/rest/v1/stages?select=id&limit=1`, com a chave publicável no cabeçalho `apikey`. O
    `%/` tira a barra do fim da URL, se houver.
- O log mostra só o status HTTP e a hora UTC: `stages read at 2026-12-20T11:22:32Z: HTTP 200`. O corpo da resposta
  vai para o `/dev/null`, e o `curl` não roda com `-v`. Status diferente de 200 vira `::error::` e a rodada fica
  vermelha.
- O agendamento roda na branch padrão, a `develop`. O arquivo vale assim que entra nela, sem esperar release.
- O keep-alive é best-effort. Ele diminui a chance de pausa e avisa quando a leitura falha, mas não substitui um
  monitoramento: o GitHub pode atrasar ou perder uma rodada agendada, e nenhuma página do Supabase define o que conta
  como atividade.
- Desde 20/12/2026, a leitura principal é a do cron-job.org (DD-072). O schedule do GitHub só criou a primeira run
  do `keep-alive.yml` às 17h29 UTC de 20/12, verde e com HTTP 200, e com atraso de horas. O `keep-alive.yml` fica
  como a segunda leitura. As seções "A sonda do schedule" e "O cron-job.org" contam.

### As escolhas do passo da leitura

- **O cabeçalho `apikey`, sem `Authorization: Bearer`.** A página "Understanding API keys" do Supabase diz: "Publishable
  and secret keys are short strings, not JWTs." e "Send publishable and secret keys on the `apikey` header, not on
  `Authorization: Bearer`."
- **Variável, e não secret.** A mesma página diz da chave publicável: "Safe to expose online: web page, mobile or
  desktop app, GitHub actions, CLIs, source code." Ela já está no código do app publicado. Como secret, ela sairia
  mascarada no log, mas o passo nunca a imprime. A variável deixa o valor conferível com `gh variable list`, sem
  ninguém mexer em segredo.
- **`--max-time 15`, `--retry 3`, `--retry-delay 5` e `--retry-all-errors`.** Medido em 20/12/2026 no `ubuntu:24.04`
  (curl 8.5.0): o `--max-time` vale para cada tentativa, e não para a soma. Numa rede que não responde, são 4
  tentativas de 15 s e 3 esperas. Com 5 s de espera, o pior caso dá 75 s e cabe no `timeout-minutes: 2`. Com os 20 s
  de antes, daria 120 s, e o GitHub cortaria o job pelo tempo antes do `::error::`.
- **O status num arquivo, e não o corpo no `--output /dev/null`.** O `curl` com `--output /dev/null` não consegue
  tentar de novo depois de um 503: ele sai com "Failed to truncate file" (exit 23) e não escreve o status. Medido em
  20/12/2026. Por isso o corpo vai pela saída padrão para o `/dev/null`, e o status vai para
  `$RUNNER_TEMP/keep-alive-status` pelo `%output{}` do `--write-out`. A documentação do GitHub diz do `RUNNER_TEMP`:
  "This directory is emptied at the beginning and end of each job."
- **O 401 não se repete.** Sem `--fail`, o `curl` só tenta de novo em erro de rede e nas respostas que ele trata como
  passageiras, como o 503. Chave errada falha de primeira.

A prova, em 20/12/2026, roda o passo tirado do próprio arquivo, num contêiner `ubuntu:24.04` com
`bash --noprofile --norc -eo pipefail`, `env -i` e `RUNNER_TEMP` limpo:

| Caso | Log | Exit | Tempo |
|---|---|---|---|
| A chave publicável, na produção | `HTTP 200` | 0 | 0 s |
| A URL com barra no fim | `HTTP 200` | 0 | 0 s |
| Uma chave errada, na produção | `HTTP 401` e o `::error::` | 1 | 1 s |
| Um servidor local que dá 503 | 4 tentativas, `HTTP 503` e o `::error::` | 1 | 15 s |
| Um servidor local que dá 401 | 1 tentativa, `HTTP 401` e o `::error::` | 1 | 0 s |
| Um endereço que não responde | 4 vezes o `curl: (28)`, `HTTP 000` e o `::error::` | 1 | 75 s |
| Um host que não existe | 4 vezes o `curl: (6)`, `HTTP 000` e o `::error::` | 1 | 15 s |

O corpo do servidor local de teste nunca apareceu no log, e a chave também não.

O `workflow_dispatch` e o `schedule` só valem para o arquivo que está na branch padrão. A primeira rodada agendada
depois do merge prova o passo novo no runner.

### Por que duas leituras

Em 20/12/2026, a primeira rodada agendada, a das 9h17 UTC, não existiu. O GitHub não criou a run, nem como falha: o
`gh api "repos/Douglasproglima/copa-kart-metal/actions/runs?event=schedule"` deu `total_count` 0 às 10h39 UTC. O
workflow estava `active` e na branch padrão. A política 36505 só vale para o `fechamento.yml`, e uma run barrada por
política aparece como falha: "When enforced, disallowed workflow runs will fail with an error." (About Actions
policies, na documentação do GitHub).

A documentação do GitHub prevê a rodada perdida: "The `schedule` event can be delayed during periods of high loads of
GitHub Actions workflow runs. High load times include the start of every hour. If the load is sufficiently high
enough, some queued jobs may be dropped." (Events that trigger workflows, seção `schedule`). Uma leitura agendada
pode sumir sem erro nenhum.

O dono decidiu em 20/12/2026: plano grátis, com duas leituras por dia. Garantia de 100% só o plano pago dá:
"Projects on paid plans aren't paused for inactivity." (página de preços do Supabase). Primeiro ficou só no GitHub, e
um agendador de fora ficou de fora. A sonda abaixo mudou a decisão.

### A sonda do schedule

A rodada das 12h43 UTC também não aparecia uma hora depois. Para saber se o defeito era do `keep-alive.yml` ou do
agendamento, a #139 pôs na `develop` o `sonda-schedule.yml`: um job só com `echo`, sem segredo e sem leitura, com
`cron: '*/5 * * * *'`. Ela entrou às 13h54min52s UTC (4d392fa).

| Hora UTC | `actions/runs?event=schedule` | O esperado |
|---|---|---|
| 14h11 | `total_count` 0 | umas 3 runs |
| 14h25 | `total_count` 0 | umas 6 runs |
| 14h56 | `total_count` 0 | umas 12 runs |
| 17h33 | `total_count` 1: a run 50656925677, do `keep-alive.yml`, e nenhuma da sonda | umas 43 runs da sonda |

A run 50656925677 é de `schedule`, na `develop`. Ela foi criada às 17h29min30s UTC e ficou verde. O log diz
`stages read at 2026-12-20T17:29:36Z: HTTP 200`. A vaga do `cron` mais próxima antes dela é a das 12h43 UTC, 4h46
antes. O GitHub não diz de qual vaga uma run veio. O schedule voltou a criar run, mas com atraso de horas, e a sonda
de 5 em 5 minutos nunca rodou. Com a pergunta respondida, a sonda saiu da `develop`.

O que se conferiu às 14h25 UTC:
- o `actions/permissions` dá `enabled: true`;
- os dois workflows estão `active`;
- o repositório não é fork, não está arquivado e tem a `develop` como branch padrão;
- o Policy insights, num print do dono, só mostra os dois `pull_request_target` barrados de 19/12;
- o githubstatus não tinha incidente.

O repositório do site deu o mesmo: `total_count` 0, medido pelo Orquestrador às 14h31 UTC. Nos fóruns do GitHub há
relatos iguais desde agosto de 2026, com o `workflow_dispatch` funcionando e nenhuma run agendada, inclusive em
workflow novo (community #209473, #213232 e #213360). Nenhum teve resposta do GitHub nem causa confirmada.

O dono decidiu, então, "cron-job.org + esperar o GitHub" (DD-072). A cópia dos dados passou a ser gerada à mão por
ele, depois de cada resultado (DD-071).

A conta: com 2 leituras por dia, o projeto só pausa se as 14 leituras de 7 dias seguidos falharem ou sumirem. Uma
leitura perdida deixa de importar.

O que nenhuma página oficial do Supabase diz é o que conta como atividade. Nenhuma diz se uma leitura pelo PostgREST
com a chave publicável conta. O ADR-0005 parte dessa premissa desde a T1.4. Se um dia o projeto pausar com as leituras
verdes, a premissa caiu, e o caminho é o plano pago.

Para o dia em que o banco estiver fora, o dono escolheu uma cópia dos dados, publicada pelo Pages do repositório do
site, e o app passa a lê-la quando o Supabase falha (ADR-0012). Como o schedule do site também não roda, o dono gera a
cópia depois de lançar cada resultado: no repositório do site, Actions, Pages, Run workflow (DD-071). A primeira
rodada assim, a run 50642160296 às 15h12 UTC, publicou o `dados/snapshot.json` com `generatedAt`
`2026-12-20T15:12:25Z`.

### O cron-job.org

A conta é do dono, no plano grátis, sem cartão. Sessão nenhuma vê a senha. A configuração da tarefa:

| Campo | Valor |
|---|---|
| Title | `Copa Kart Metal keep-alive` |
| URL | `https://xndueknsmytkbqqvrlqr.supabase.co/rest/v1/stages?select=id&limit=1` |
| Horário | Personalizado: horas 1 e 13, minuto 0, todo dia, com o fuso `America/Sao_Paulo` da conta (4h e 16h UTC) |
| Method | `GET` |
| Header | `apikey` com a chave publicável, a mesma do app e da variável `SUPABASE_PUBLISHABLE_KEY` |
| Notificações | Quando falha, já na primeira falha. Quando volta depois de uma falha. Quando a tarefa é desligada |

- A leitura é a mesma do `keep-alive.yml`. A chave publicável já está no código do app publicado, então ela no
  cron-job.org não abre nada novo (seção "As escolhas do passo da leitura").
- Não tem token do GitHub. O cron-job.org chama a produção direto, e não o `workflow_dispatch`.
- O horário fica pelo menos 3 h longe das rodadas do `keep-alive.yml`, às 0h43 e 12h43 UTC. Se o GitHub voltar, as
  quatro leituras se espalham pelo dia. O minuto 0 não atrapalha: o atraso na virada da hora é do GitHub.
- O teste da tarefa ("Test run") deu `200 OK` em 1,27 s, com o cabeçalho `Date: Sun, 20 Dec 2026 15:52:27 GMT`, num
  print do dono.
- O cron-job.org desliga sozinho a tarefa que falha mais de 25 vezes seguidas (FAQ do cron-job.org). Com duas leituras
  por dia, são uns 12 dias, e o e-mail de falha chega muito antes.
- O critério da T1.4 no plano da Fase 1 é "A primeira rodada agendada aparece verde". Quem o cumpre é a run
  50656925677 do `keep-alive.yml` (seção "A sonda do schedule"). O histórico do cron-job.org, num print do dono, prova
  a leitura principal.

### O alerta por e-mail

O GitHub manda o aviso da rodada agendada a uma conta só: "Notifications for scheduled workflows are sent to the user
who initially created the workflow." Se outra pessoa muda o `cron`, "subsequent notifications will be sent to that
user instead." (Notifications for workflow runs, na documentação do GitHub). O `keep-alive.yml` nasceu no 6b77bbb
(#35), e o `cron` mudou no 0a23f86 (#119), os dois com a conta do dono.

O e-mail só sai se a conta tiver as notificações de Actions por e-mail ligadas: "If you enable email or web
notifications for GitHub Actions, you'll receive a notification when any workflow runs that you've triggered have
completed." A API do GitHub não mostra essa configuração. Quem confere é o dono, em `github.com/settings/notifications`:

- na seção Actions, "Email" marcado e "Only notify for failed workflows";
- em "Default notifications email", o endereço que ele lê.

É configuração da conta, e não do repositório: nenhum arquivo daqui a liga, e ela vale para todo repositório do dono.
Em 20/12/2026, o print do dono mostrou a linha System, Actions em "Don't notify". Até ele trocar, nenhuma rodada
vermelha mandava e-mail.

A prova, sem rodar o keep-alive à mão, em 20/12/2026:

1. O dono trocou a linha Actions para "Email. (Failed workflows only)", com o print da tela salva.
2. Uma sonda temporária, com `on: push` numa branch de prova, falhou de propósito na run 50623090150, disparada pela
   conta Douglasproglima, às 12h08 UTC.
3. O e-mail "Sonda do alerta: All jobs have failed" chegou ao Gmail do dono às 12h12 UTC, com o print dele.
4. A branch, a run e a sonda saíram depois.

A sonda prova o canal: a configuração da conta e o e-mail que ela usa. A rodada agendada manda para a mesma conta pela
regra da documentação citada acima.

### Quando chega o e-mail de falha

O roteiro do dono, que dá para seguir pelo celular, longe do computador.

1. Uma falha sozinha não é urgente. O projeto só pausa depois de 1 semana sem atividade, e a próxima leitura roda em
   até 12 h. Se ela passar, não há mais nada a fazer.
2. No e-mail, "View workflow run", o job `read-production` e a linha `stages read at ...: HTTP ...`:

   | No log | O que é | O que o dono faz |
   |---|---|---|
   | `HTTP 000` | Rede ou GitHub | Nada. Espera a próxima leitura |
   | `HTTP 401` | A chave publicável mudou ou saiu | Chama a sessão DevOps quando puder |
   | `HTTP 5xx` ou outro número | Algo no Supabase, talvez o projeto pausado | Abre o painel do Supabase (passo 3) |
   | "Repository variable ... is empty" | Uma variável do repositório sumiu | Chama a sessão DevOps quando puder |

3. Pelo navegador do celular, `supabase.com/dashboard`, o projeto. Se estiver pausado, o dono restaura pelo botão do
   painel. Enquanto isso, o app provavelmente não mostra o cache (seção "O cache com o projeto pausado").
4. Dois e-mails seguidos, ou seja, 24 h de falha, ou uma corrida chegando: o dono olha o painel do Supabase como no
   passo 3, sem esperar.

Duas coisas não estão medidas:

- o status HTTP que a produção dá com o projeto pausado. Nunca se viu;
- se a rodada perdida avisa alguém. Hoje não avisou: uma rodada que o GitHub não cria não manda e-mail. Por isso
  ficar sem e-mail não prova que a leitura aconteceu.

### Os 60 dias (achado A-007)

O repositório é público, porque o GitHub Pages grátis exige isso. A documentação do GitHub, na seção `schedule` de
"Events that trigger workflows": "In a public repository, scheduled workflows are automatically disabled when no
repository activity has occurred in 60 days." Ela não diz o que conta como atividade. Também não diz se o aviso chega
antes ou depois de desligar.

O que se faz:

1. Na temporada, as PRs que refazem os avisos do Dependabot e os merges dão commits na `develop` toda semana. Não está
   escrito que isso conta como atividade. O risco continua, só fica menor.
2. O app aberto pelos pilotos também mantém o Supabase ativo. Fora da temporada, os dois param juntos.
3. Uma vigia que não depende do workflow agendado: o Orquestrador roda `gh workflow list --all` uma vez por mês e
   confere que o `keep-alive.yml` não está como `disabled_inactivity`. A conferência entra no `docs/ESTADO.md`. Se
   estiver desligado, o comando que liga de novo é o `gh workflow enable keep-alive.yml`.
4. Se pausar mesmo assim, o dono reativa no painel. Enquanto isso, o cache do service worker provavelmente não
   aparece (seção abaixo), e quem cobre é a cópia diária no Pages do site (ADR-0012).

### O cache com o projeto pausado

Lido em 20/12/2026 no `ngsw-worker.js` do `@angular/service-worker` instalado e no `apps/web/ngsw-config.json`. O
`dataGroup` do Supabase é `freshness`, com `timeout: 5s` e `maxAge: 7d`. No `handleFetchWithFreshness`, o service
worker só devolve a cópia guardada quando a rede falha ou passa do `timeout`. Uma resposta de erro que chega antes
dos 5 s volta para o app como está, e o `cacheResponse` não guarda resposta que não seja `ok`.

Se o projeto pausado responder rápido com um erro, o app mostra "O servidor está dormindo", e não a última
classificação. O `championship-store.ts` supõe que esse erro é o status 540. Nenhum dos dois foi medido: nunca se viu
a produção pausada. Também não se provou num celular. A cópia guardada some depois de 7 dias pelo `maxAge`.

O ADR-0005 diz que o app mostra o cache com o projeto pausado. O achado foi passado ao Orquestrador. A saída de
emergência é a cópia diária em JSON no Pages do site, que o app lê quando o Supabase falha com 540, 5xx ou erro de
rede (ADR-0012).

## O roteiro nos celulares do dono (T2.7)

Em 19/12/2026, antes da `v1.0.0`, o dono fez o roteiro do `.claude/rules/testes.md` nos celulares dele. Ele escolheu,
com o Orquestrador, um túnel temporário da Cloudflare e os dados do seed do banco local. A produção não foi tocada.

O que se montou, nada disso em commit:

- Um worktree de prova, sem branch, no 1275f68. O build de prova pede `/rest/v1/` na própria origem
  (`supabaseUrl: ''`), com a chave publicável local. O `dataGroup` ganhou o padrão relativo `/rest/v1/**`, para a
  leitura entrar no cache. Assim, o build não depende do endereço do túnel, que muda a cada subida.
- Um servidor de prova em Node, só em `127.0.0.1`. Ele serve o build em `/copa-kart-metal/`, como o Pages, e repassa ao
  banco local só o `GET` em `/rest/v1/`, fora o `rpc/`. Ele troca o `apikey` pela chave publicável local e apaga o
  `Authorization` do cliente. Qualquer outro método dá 405, e qualquer outro caminho dá 404.
- O `cloudflared` 2026.12.2, do release oficial do GitHub da Cloudflare, com o SHA-256 conferido, rodando da pasta
  temporária, sem instalar nada. O quick tunnel dá um endereço `*.trycloudflare.com` aleatório.

O que se mediu antes de passar o endereço ao dono:

- No navegador com o perfil Pixel 7:
  - o Chrome não aponta erro de instalação;
  - no modo avião, a classificação aparece com "Sem internet. Mostrando os dados de 19/12, 19:19.";
  - o aviso "Nova versão disponível" aparece, e o "Atualizar" carrega a versão nova;
  - o `POST` dá 405.
- Pelo túnel, de fora: o app e o `GET` dão 200; o `POST` dá 405; o `/auth/v1/` e o `/storage/v1/` dão 404.
- Um `Authorization: Bearer` forjado pelo túnel dá 200 com os dados anônimos. O mesmo token direto no banco local dá
  401 (`PGRST301`). Isso prova que o servidor apaga o cabeçalho.

Uma nota de método: com uma sessão CDP aberta antes do `setOffline` do Playwright, o aviso de sem internet não
apareceu. Com a sessão CDP no fim, ou sem ela, ele aparece. O e2e do projeto não abre sessão CDP.

O resultado:

| Passo | Android | iPhone |
|---|---|---|
| 1 e 2. Instalar e abrir pelo ícone | Sem a barra do navegador | Conferido pelo dono, sem print |
| 3. Modo avião | As quatro telas com "Sem internet. Mostrando os dados de 19/12, 19:28." | Conferido pelo dono, sem print |
| 4. Versão nova | "Nova versão disponível" e o "Atualizar" | Conferido pelo dono, sem print |
| 5. Do lançamento ao celular | Cerca de 5 s, medido pelo dono | |

A versão nova foi um segundo build, que muda só o `appData` do `ngsw-config.json`. Ela entrou às 23:26:39 UTC, no mesmo
endereço. No log do servidor, depois disso, vieram 6 pedidos do `ngsw.json`, 2 do `ngsw-worker.js`, o `index.html` e
as quatro tabelas de novo.

O passo 5 tem uma lacuna: o dono não disse se os 5 s foram com o app aberto ou fechado. O plano pede os dois. A
medida que vai para o guia do admin se refaz depois da `v1.0.0`, no app publicado e com os dados da produção, na T3.2
ou na T3.5.

Os prints estão em `docs/images/`:

| Tela | Arquivo |
|---|---|
| Início, sem internet | `t27-android-inicio.jpeg` |
| Classificação Geral, sem internet | `t27-android-classificacao-geral.jpeg` |
| Classificação Por etapa, sem internet | `t27-android-classificacao-por-etapa.jpeg` |
| Etapas, sem internet | `t27-android-etapas.jpeg` |
| Regras, a tabela, sem internet | `t27-android-regras.jpeg` |
| Regras, o texto, sem internet | `t27-android-regras-texto.jpeg` |
| Nova versão disponível | `t27-android-nova-versao.jpeg` |

No fim, o túnel e o servidor foram parados pelo PID, e o worktree de prova saiu.

## O check do fechamento

O pedido do dono é que toda PR feche com a limpeza e os docs em dia (DD-058). O `.github/workflows/fechamento.yml` cobra
isso no CI, com o job `fechamento`. Ele roda em toda PR, para qualquer base, release e hotfix incluídos. Roda de novo
quando a PR é aberta, editada, recebe commit ou é reaberta. Por isso, corrigir o corpo da PR já basta para ele rodar de
novo.

Ele falha quando:

1. a seção `## Fechamento` (ou `###`) do corpo falta, não tem item, ou tem item sem marcar que não termina com "não se
   aplica: <motivo>";
2. a PR muda `apps/` ou `packages/` sem mudar o `docs/ROADMAP.md`, e o corpo não tem "ROADMAP: não se aplica:
   <motivo>". Vale para a `chore` e para a refeita do Dependabot;
3. a PR muda `apps/web/src/app/features/`, `ui/` ou `layout/` sem mudar o `README.md` nem o `docs/images/`, e o corpo
   não tem "README: não se aplica: <motivo>".

O motivo não pode ser vazio. As três regras leem o corpo sem os comentários `<!-- -->`, porque o comentário do
template cita a forma das dispensas e não pode valer como uma delas. Um item de exemplo dentro de comentário também não
conta.

A regra 1 lê o corpo igual ao hook que confere a criação da PR (`.claude/hooks/pr-fechamento.mjs`, DD-059):

- o título é `##` ou `###`, e pode ter texto depois de "Fechamento";
- a seção acaba no próximo título de nível 1 a 3;
- o item começa com `-` ou com `*`;
- "não se aplica" vale sem diferença de maiúscula, e com ou sem til.

O que passa no hook passa na regra 1. As regras 2 e 3 olham o diff, que o hook não vê.

### Por que `pull_request_target`

- Com `pull_request`, a PR roda a versão do workflow que ela mesma traz. Uma PR poderia afrouxar o check e passar nele.
- Com `pull_request_target`, vale sempre o workflow da base. O preço é que a PR que cria ou muda o check não roda a
  versão nova. A prova dela vem com PRs de teste, depois do merge.
- O `pull_request_target` roda com o token da base, então o job nunca faz checkout nem roda código da PR:
  - o corpo chega por `env`, sem interpolar no script;
  - a lista de arquivos vem da API, `GET /pulls/<n>/files?per_page=100` com `--paginate`, contando o nome antigo dos
    renomeados;
  - as permissões são só `contents: read` e `pull-requests: read`;
  - nenhum texto do corpo vira comando de workflow, porque toda linha que o job escreve começa com texto fixo.

### A prova antes do merge

- Um harness roda o passo das regras como o runner: num contêiner `ubuntu:24.04`, com mawk 1.3.4, grep 3.11, bash 5.2
  e perl 5.38, e `bash --noprofile --norc -eo pipefail`, `LANG=C.UTF-8` e sem as variáveis de agente.
- 19 PRs de exemplo, vermelha e verde para cada regra e cada dispensa: 19 certas.
  - um corpo com `$(touch ...)`, crase e `::error::` não executou nada;
  - a dispensa só dentro do comentário não valeu.
- 19 corpos rodados no hook e na regra 1: decisão igual em todos.
- Depois que o hook e a regra 1 passaram a tirar os comentários (#97 e a PR seguinte): 27 corpos, decisão igual em
  todos. Entram aí o item aberto dentro de comentário, a seção inteira dentro de comentário, o comentário que não
  fecha, dois comentários na mesma linha, o motivo só dentro de comentário, e o template real cru e todo marcado.

## A saída de emergência do service worker

É para quando um service worker com defeito for publicado e o app parar de abrir nos celulares. Pela documentação do
Angular:

- Se o `ngsw.json` responder 404, o service worker apaga os caches e se desregistra.
- O `safety-worker.js` vem no pacote `@angular/service-worker`. Servido no endereço do `ngsw-worker.js`, ele desregistra
  o service worker e apaga os caches.

O `deploy.yml` ganha na T0.5 a entrada `disable_service_worker` no `workflow_dispatch`. Com ela ligada, depois do
build e antes do artefato:

- `dist/safety-worker.js` é copiado sobre `dist/ngsw-worker.js`. O build do Angular já põe o `safety-worker.js` no
  `dist`, igual byte a byte ao do pacote (`cmp`, em 19/12/2026);
- `dist/ngsw.json` é apagado.
- O `smoke` passa a conferir o contrário: o `ngsw-worker.js` publicado tem o `unregister`, e o `ngsw.json` dá 404.

O passo a passo:

1. O dono dá o ok na conversa, porque é publicação.
2. O Orquestrador roda: `gh workflow run deploy.yml --ref main -f disable_service_worker=true`.
3. Quem abrir o app recebe o desregistro, e o app passa a vir da rede, sem cache. O service worker antigo só procura a
   versão nova depois de uns segundos com a página parada. Na prova, 3 segundos não bastaram, e 10 bastaram. Quem
   avisa os pilotos pede para abrir o app e esperar uns 10 segundos antes de fechar.
4. A correção vem por hotfix na `main`. O deploy normal publica o `ngsw-worker.js` de verdade, e o app o registra de
   novo.

A T0.5 provou a saída uma vez, fora da produção, no Chromium do Playwright, com o `dist` servido pelo
`scripts/serve-pages.mjs`. Com o service worker registrado, havia 1 registro e 5 caches `ngsw:`. A prova trocou os
arquivos como o `deploy.yml` troca e recarregou a página. Depois da primeira recarga com 10 segundos de espera: 0
registro e 0 cache. A saída está na PR da T0.5.

## Os secrets e as variáveis

O dono cria os secrets. O DevOps nunca vê nem escreve chave secreta, senha ou token.

| Nome | Tipo | Onde | Valor | Usado por |
|---|---|---|---|---|
| `SUPABASE_DB_URL` | secret | Environment `supabase-production` | A URI do **Session pooler**, porta 5432, com a senha do banco: `postgresql://postgres.xndueknsmytkbqqvrlqr:<senha>@<host do pooler>:5432/postgres`. No painel: botão Connect, Session pooler | Job `migrations` |
| `SUPABASE_URL` | variável | Repositório | `https://xndueknsmytkbqqvrlqr.supabase.co` | `keep-alive.yml` |
| `SUPABASE_PUBLISHABLE_KEY` | variável | Repositório | A chave publicável (`sb_publishable_...`), em Settings, API Keys | `keep-alive.yml` |

- O pooler, e não a conexão direta. No Free, a conexão direta é só IPv6, e o GitHub Actions só conecta por IPv4. O
  pooler é IPv4 em todos os planos.
- Não entra token de acesso do Supabase (`SUPABASE_ACCESS_TOKEN`). O `--remote=<url>` não precisa dele, e um token dá
  acesso à conta, não só ao projeto.
- A chave secreta do Supabase (a antiga `service_role`) não entra em lugar nenhum.
- O ref do projeto e a chave publicável não são segredo: os dois vão no app.
- Senha vazada: o dono troca em Settings, Database, "Reset database password", e atualiza o secret.

### O Environment `supabase-production`

Em Settings, Environments, criado pelo dono ou pelo Orquestrador:

- Required reviewers: Douglasproglima. No Free, só existe em repositório público, que é o caso.
- Prevent self-review: desligado (seção "A trava contra as próprias sessões").
- Deployment branches and tags: só `main`.
- Sem wait timer.
- O secret `SUPABASE_DB_URL` mora aqui, e não nos secrets do repositório. Assim só o job que cita o Environment o
  recebe, e só depois da aprovação.

### O roteiro do dono: o secret `SUPABASE_DB_URL`

Antes da release `v0.2.0`. O dono faz tudo nas telas do Supabase e do GitHub.

**O dono nunca cola a senha nem a URI na conversa com uma sessão, nem no terminal de uma sessão do Claude Code.** O
valor vai do painel do Supabase direto para a tela do GitHub. Também não passa por arquivo nem por mensagem.

1. **Copiar a URL do pooler.** No painel do Supabase, no projeto `api-copa-kart-metal`, o botão **Connect** no topo.
   Na aba da string de conexão, escolher o tipo **URI** e o método **Session pooler**. A URL tem a forma
   `postgresql://postgres.xndueknsmytkbqqvrlqr:[YOUR-PASSWORD]@<host do pooler>:5432/postgres`. Conferir a porta 5432,
   que é a do Session pooler. A 6543 é a do Transaction pooler e não serve para migration.
2. **Pôr a senha no lugar de `[YOUR-PASSWORD]`**, sem os colchetes. É a senha do banco escolhida ao criar o projeto. Se
   ela tiver `@`, `:`, `/`, `?`, `#` ou `%`, a URL quebra. Nesse caso, a senha se troca em Project Settings, Database,
   "Reset database password", com o gerador do próprio painel, e não uma senha inventada. A senha nova:
   - tem só letras e números;
   - tem 32 caracteres ou mais. Se o gerador der menos, ou der algum símbolo, gerar de novo.
3. **Criar o secret.** No GitHub, no repositório: Settings, Environments, `supabase-production`, "Environment secrets",
   "Add environment secret". Nome `SUPABASE_DB_URL`, valor a URL do passo 2, e "Add secret".
4. **Avisar a sessão.** Ela confere só o nome, nunca o valor:
   `gh api repos/Douglasproglima/copa-kart-metal/environments/supabase-production/secrets --jq '.secrets[].name'`.

A URL só é testada de verdade na primeira rodada do job `migrations`, na `v0.2.0`. Se a conexão falhar ali, o job para
antes de aplicar qualquer coisa.

### O roteiro do dono: as variáveis do keep-alive

Depois da release `v0.2.0`, que cria a tabela `championships` na produção. Os dois valores são públicos por desenho
(vão no app), mas o dono os cria na tela, como os outros.

1. No GitHub: Settings, "Secrets and variables", Actions, aba **Variables**, "New repository variable".
2. `SUPABASE_URL` com o valor `https://xndueknsmytkbqqvrlqr.supabase.co`.
3. `SUPABASE_PUBLISHABLE_KEY` com a **Publishable key** (`sb_publishable_...`), em Project Settings, API Keys, no
   Supabase. Nunca a **Secret key** (`sb_secret_...`): ela ignora a RLS e não sai do painel.
4. A sessão confere com `gh variable list`, roda o keep-alive à mão e manda o link da rodada.

## O que o Orquestrador liga no GitHub

Depois do merge da T0.3, nos rulesets:

- `develop` e `main`: os oito checks obrigatórios (`lint`, `format`, `test`, `build`, `e2e`, `db-test`, `db-types` e
  `audit`), com o GitHub Actions como origem.
- "Require branches to be up to date" desligado. Com quatro sessões abrindo PR, ele obrigaria a atualizar a branch a
  cada merge. A PR de release roda o CI inteiro de novo sobre a `develop` final, e é ela que vai à produção.
- Nenhum check da integração do Supabase entre os obrigatórios.

Em Settings, Actions, General:

- "Workflow permissions": só leitura. Cada workflow pede o que precisa.
- "Allow GitHub Actions to create and approve pull requests": desligado.
- "Actions permissions": só as actions criadas pelo GitHub. Todas as deste plano são do GitHub (`actions/*`). O Supabase
  CLI vem pelo npm.
- Se a tela tiver a opção de exigir actions fixadas por SHA completo, ligada.
- "Approval for running fork pull request workflows": "Require approval for all external contributors".

Em Settings, Environments: o `github-pages` só com a `main`, e o `supabase-production` como acima.

## A ordem das tarefas

1. O plano, na PR #23. Feito.
2. T0.5: o `deploy.yml` com `build`, `pages`, `smoke` e a saída de emergência. Entra na `develop` já. O "Pronto quando"
   espera a `v0.1.0`.
3. T0.3: o `ci.yml` e o `dependabot.yml`, depois da T0.2 mergeada. Com o template da PR.
4. A PR do `e2e` com o banco, antes da T2.1.
5. T1.3: o job `migrations`, depois da T1.1 mergeada.
6. T1.4: o `keep-alive.yml`, logo depois da T1.3.

## O que o dono decidiu

Na conversa com a sessão DevOps, em 19/12/2026. O Planejador registra cada ponto em `docs/plano/decisoes-do-dono.md`.

1. O caminho das migrations é o (b), o workflow com o Environment `supabase-production`.
2. A integração nativa sai. O próprio dono a desliga ("Disable integration") e remove o app do Supabase do repositório.
3. Uma release `v0.2.0` no fim da Fase 1 leva o esquema à produção pelo `deploy.yml`.
4. O keep-alive roda uma vez por dia. Em 20/12/2026, depois da rodada perdida, o dono trocou para o grátis reforçado:
   duas leituras por dia, só no GitHub (seção "Por que duas leituras"). No mesmo dia, depois da sonda, trocou para o
   cron-job.org, com o GitHub de segunda leitura (DD-072).
5. A trava é a conversa mais o clique. O dono dá o ok da release na conversa. Quando a release traz migration nova, ele
   também aprova no Environment, no GitHub. A release só com mudança no app publica sem o clique. A regra do
   `.claude/rules/supabase.md` muda com o ADR-0011 aceito.

O dono decidiu em 19/12/2026, nas DD-043 a DD-047, seguindo as recomendações. A decisão está no
`docs/adr/ADR-0011-deploy-pela-main.md`.
