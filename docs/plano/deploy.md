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
`deploy.yml`, e não de `pages.yml`. A T0.5 e a T0.6 citam `pages.yml` (o arquivo e o badge do README). O Planejador
troca o nome nas duas.

### Migration que muda o que o app lê

O app no ar e o banco novo convivem por alguns minutos, e o celular com cache convive por dias. A regra:

- Migration que só acrescenta (tabela, coluna com valor padrão, índice) vai numa release só.
- Migration que remove ou renomeia vai em duas. Na primeira release, o app para de usar a coluna. Na seguinte, a
  migration a remove. Com o dump antes (seção "A trava da produção").

## O CI (T0.3)

`.github/workflows/ci.yml`, em `pull_request` para `develop` e `main`. Roda também nas PRs do Dependabot.

O que vale para todos os jobs:

- `runs-on: ubuntu-24.04`, fixo, e não `ubuntu-latest`, para a imagem não trocar sem aviso.
- `permissions: contents: read` no topo. Nenhum job do CI usa secret.
- `concurrency` com o grupo `ci-${{ github.head_ref }}` e `cancel-in-progress: true`.
- `actions/checkout` com `persist-credentials: false`. O job não precisa do token depois do checkout.
- `actions/setup-node` com `node-version-file: .nvmrc` e `cache: npm`.
- `timeout-minutes` em cada job, com o tempo medido na T0.3 somado de uma folga.
- O Supabase CLI roda pelo `npx supabase`, na versão do `package.json`. Não entra a action `supabase/setup-cli`.

Os oito jobs, com os nomes que o Orquestrador liga nos rulesets:

| Job | Passos depois do `npm ci` | Observação |
|---|---|---|
| `lint` | `npm run lint` | |
| `format` | `npm run format:check` | |
| `test` | `npm test` | |
| `build` | `npm run build` | Confere que o `dist` tem `404.html` e `.nojekyll` |
| `e2e` | Navegadores do Playwright e `npm run e2e` | O banco entra numa PR própria, antes da T2.1 |
| `db-test` | `npm run db:start`, `npm run db:reset` e `npm run db:test` | |
| `db-types` | `npm run db:start`, `npm run db:types` e `git diff --exit-code` | |
| `audit` | `npm audit --audit-level=high` | Sem `npm ci`: o audit lê só o `package-lock.json` |

O `ci.yml` só entra depois da T0.2 mergeada. Sem a pasta `supabase/`, o `db-test` e o `db-types` não teriam o que rodar.

### O cache e o tempo

O `npm ci` leva uns 8 minutos na máquina do dono, segundo o Orquestrador. No runner ainda não foi medido. O plano:

1. `cache: npm` do `setup-node`. Ele guarda o cache global do npm, com o hash do `package-lock.json` na chave. Não guarda
   o `node_modules` (README do `setup-node`). O `npm ci` continua rodando, mas sem baixar da rede.
2. A T0.3 mede o `npm ci` de cada job com o cache quente e põe o número na PR.
3. Se passar de 3 minutos, entra o `actions/cache` do `node_modules`, com a chave feita do sistema, da versão do Node e
   do hash do lock. Com o cache encontrado, o job pula o `npm ci`. Essa troca só entra com a medida que a justifica.
4. No `e2e`, os navegadores ficam em cache com a versão do `@playwright/test` na chave. Com o cache encontrado, roda só
   o `npx playwright install-deps chromium webkit`, que instala as bibliotecas do sistema.
5. No `db-test` e no `db-types`, a T0.3 mede o `npm run db:start`, que baixa as imagens do Docker. Se pesar, o DevOps
   propõe ao Orquestrador subir sem os serviços que os testes não usam, como o Studio. Isso mexe no `package.json` e passa
   pelo Desenvolvedor.

Os oito jobs rodam em paralelo. O tempo da PR é o do job mais lento, não a soma.

### O e2e com o banco

A partir da T2.1, o app lê o Supabase. O job `e2e` passa a rodar `npm run db:start` e `npm run db:reset` antes do
`npm run e2e`, com a configuração `e2e` do app apontando para o banco local. Teste nunca aponta para a produção. Isso
entra numa PR do DevOps, antes da T2.1 ou junto dela. O Orquestrador decide quando.

## O Dependabot (T0.3)

`.github/dependabot.yml`:

- `npm` na raiz, que tem o único `package-lock.json`, e `github-actions`. Os dois semanais, com `target-branch: develop`.
- Um grupo para as atualizações `minor` e `patch` de cada ecossistema, numa PR só por semana.
- Versão principal fica fora do grupo e vem numa PR própria (`.claude/rules/dependencias.md`). Os pacotes `@angular/*`
  ignoram a versão principal, porque ela só entra pelo `ng update`.
- `commit-message` com o prefixo `chore` e o escopo `deps`. O título continua em inglês, porque é o Dependabot que
  escreve. O Orquestrador acerta o título da PR antes do squash, se quiser a descrição em português.
- As PRs do Dependabot não precisam de secret. O CI não usa nenhum.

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
  `github-pages`. Todas fixadas por SHA, com a versão no `name` do step. O GitHub recusa action sem SHA completo: o
  Orquestrador ligou o `sha_pinning_required`.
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
   commit. Se não trouxe, o `migrations` é pulado sem pedir aprovação, e o `pages` segue.
2. O `migrations` roda no Environment `supabase-production`, que espera o dono aprovar.
3. Os passos, com o Supabase CLI do `package.json` e `--remote="$SUPABASE_DB_URL"`:
   - `npx supabase migration list --remote=...`, para a rodada mostrar o que já está lá e o que é novo;
   - `npx supabase db push --dry-run --remote=...`, para mostrar o que vai rodar;
   - `npx supabase db diff --remote=...`. Saída com qualquer SQL para o job. Alguém mexeu no esquema pelo painel, e quem
     resolve é o dono;
   - a trava de migration destrutiva (abaixo);
   - `npx supabase db push --remote=...`.
4. O `--remote=<url>` dispensa o `link` e o token de acesso da conta. Pelo `--help` da 3.7.0, as permissões de token só
   se aplicam ao `--remote` sem URL. O `--linked` e o `--db-url` estão obsoletos na versão 3 e saem na 4.
5. O `db diff` cria um banco de sombra no Docker. O runner `ubuntu-24.04` tem Docker.

### A trava de migration destrutiva

- O job procura, nas migrations novas, `drop table`, `drop column`, `drop schema`, `truncate` e `delete from`, sem
  diferenciar maiúscula. Se achar, ele para antes do push e diz qual arquivo e qual linha.
- O dono faz o dump na máquina dele: `npx supabase db dump --data-only --remote=<url> -f <arquivo fora do repositório>`.
- Depois, o Orquestrador roda o `deploy.yml` pelo `workflow_dispatch` com a entrada `dump_done: true`, e o dono aprova
  de novo no Environment.
- O dump nunca vira artefato do Actions. Num repositório público, quem tem leitura do repositório baixa os artefatos.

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
  metade disso. O plano roda **uma vez por dia**, com `cron: '17 9 * * *'` (9h17 UTC, 6h17 em Brasília). A folga cobre
  rodadas que o GitHub atrasa ou pula sob carga, que se concentram na virada da hora.
- `workflow_dispatch` para rodar à mão.
- `permissions: {}`, sem checkout e sem action. Só um `curl`, que falha se a resposta não for 200:
  `GET ${{ vars.SUPABASE_URL }}/rest/v1/championships?select=id&limit=1`, com a chave publicável no cabeçalho `apikey`.
  A documentação manda a chave publicável no `apikey`, e não no `Authorization: Bearer`.
- O agendamento roda na branch padrão, a `develop`. O arquivo vale assim que entra nela, sem esperar release.
- A tabela `championships` nasce na T1.1, e a T1.4 vem depois da T1.3. Se o projeto pausar antes, o dono o reativa no
  painel. A documentação diz que um projeto pausado pode ser restaurado durante 1 ano.

### Os 60 dias (achado A-007)

A documentação do GitHub: "In a public repository, scheduled workflows are automatically disabled when no repository
activity has occurred in 60 days." Ela não diz o que conta como atividade. Também não diz se o aviso chega antes ou
depois de desligar. Ela só diz que o aviso vai para quem mexeu por último no `cron`.

O que se faz:

1. Na temporada, as PRs semanais do Dependabot e os merges dão commits na `develop` toda semana. Não está escrito que
   isso conta como atividade. O risco continua, só fica menor.
2. O app aberto pelos pilotos também mantém o Supabase ativo. Fora da temporada, os dois param juntos.
3. Uma vigia que não depende do workflow agendado: o Orquestrador roda `gh workflow list --all` uma vez por mês e
   confere que o `keep-alive.yml` não está como `disabled_inactivity`. A conferência entra no `docs/ESTADO.md`. Se
   estiver desligado, o comando que liga de novo é o `gh workflow enable keep-alive.yml`.
4. Se pausar mesmo assim, o dono reativa no painel, e o app mostra o cache enquanto isso (ADR-0005).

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
| `SUPABASE_DB_URL` | secret | Environment `supabase-production` | A URI do **Session pooler**, porta 5432, com a senha do banco: `postgresql://postgres.xdueknsmytkbqqvrlqr:<senha>@<host do pooler>:5432/postgres`. No painel: botão Connect, Session pooler | Job `migrations` |
| `SUPABASE_URL` | variável | Repositório | `https://xdueknsmytkbqqvrlqr.supabase.co` | `keep-alive.yml` |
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
4. O keep-alive roda uma vez por dia.
5. A trava é a conversa mais o clique. O dono dá o ok da release na conversa. Quando a release traz migration nova, ele
   também aprova no Environment, no GitHub. A release só com mudança no app publica sem o clique. A regra do
   `.claude/rules/supabase.md` muda com o ADR-0011 aceito.

## Rascunho do ADR-0011

```markdown
# ADR-0011: O deploy sai da main por um workflow do GitHub, com o banco antes do app e a aprovação do dono

- Estado: proposto
- Data: 2026-12-19

## Contexto

A main é a produção. O app vai para o GitHub Pages, e o esquema vai para o Supabase grátis. A regra era aplicar
migration só com o dono confirmando na conversa, com o db diff antes e o dump antes de apagar. O dono conectou a
integração nativa do Supabase com o GitHub. Ela aplica as migrations a cada merge na production branch, sem aprovação,
sem diff e sem dump. O branching por PR é só do Pro.

## Decisão

- Um workflow, o deploy.yml, roda no push da main: build, migrations, Pages e smoke, nessa ordem.
- O job de migrations só roda quando a release traz migration nova. Ele espera a aprovação do dono no Environment
  supabase-production, restrito à main. Antes do push, ele lista o que vai rodar, compara o esquema da produção com as
  migrations e para se forem diferentes. Ele também para em migration destrutiva até o dono fazer o dump.
- O Supabase CLI fala com o banco pelo --remote com a URL do Session pooler. O único secret é essa URL, guardada no
  Environment. Não há token de acesso da conta no GitHub.
- A integração nativa do Supabase fica desligada.
- O CI tem oito jobs obrigatórios, todos sem secret. As actions são só as do GitHub, fixadas por SHA.
- O keep-alive roda uma vez por dia, só com a chave publicável. O Orquestrador confere todo mês se ele não foi
  desligado pelos 60 dias sem atividade.

## Alternativas descartadas

- Integração nativa com a production branch main: sem a aprovação do dono, sem diff, sem dump, e publica o banco sem
  ordem com o app.
- Primeiro db push sempre à mão pelo dono: deixa o caminho automático sem prova até a v1.0.0.
- Token de acesso do Supabase no GitHub: dá acesso à conta, e a URL do banco basta.
- Dump como artefato do Actions: no repositório público, quem tem leitura baixa.

## Consequências

- A regra do supabase.md muda: a confirmação do dono é a aprovação no Environment, depois do ok da release.
- Migration que remove ou renomeia vai em duas releases.
- As sessões usam a conta do dono no gh. A aprovação de deploy pela API fica negada no .claude/settings.json.
- Se o keep-alive for desligado e ninguém perceber, o projeto pausa, e o app mostra o cache até o dono reativar.
```
