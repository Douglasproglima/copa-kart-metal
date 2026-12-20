# ADR-0011: O deploy sai da main por um workflow do GitHub, com o banco antes do app e a aprovação do dono

- Estado: aceito
- Data: 2026-12-19

O rascunho é do DevOps, no `docs/plano/deploy.md` (PR #23). O dono aceitou as recomendações em 19/12/2026 (DD-043 a
DD-047). O plano tem o detalhe de cada job; este ADR guarda a decisão.

## Contexto

- A `main` é a produção. O app vai para o GitHub Pages, e o esquema vai para o Supabase grátis.
- A regra era aplicar migration só com o dono confirmando na conversa, com o `db diff` antes e o dump antes de apagar.
- O dono conectou a integração nativa do Supabase com o GitHub. Ela aplica as migrations a cada merge na production
  branch, sem aprovação, sem diff e sem dump.
- O branching por PR é só do plano Pro.

## Decisão

- Um workflow, o `deploy.yml`, roda no push da `main`: build, migrations, Pages e smoke, nessa ordem.
- O job de migrations só roda quando a release traz migration nova (DD-043).
  - Ele espera a aprovação do dono no Environment `supabase-production`, restrito à `main`.
  - Antes do push, ele lista o que vai rodar e compara o esquema da produção com as migrations. Para se forem
    diferentes.
  - Ele também para em migration destrutiva, até o dono fazer o dump.
- A confirmação do dono para mexer no esquema de produção passa a ser dupla: o ok da release na conversa e a aprovação
  dele no Environment (DD-047).
- O Supabase CLI fala com o banco pelo `--remote`, com a URL do Session pooler.
  - O único secret é essa URL, guardada no Environment.
  - Não há token de acesso da conta no GitHub.
- A integração nativa do Supabase com o GitHub fica desligada (DD-044).
- O esquema da Fase 1 vai à produção pela release `v0.2.0`, que prova o caminho antes da `v1.0.0` (DD-045).
- O `deploy.yml` também tem a entrada `apply_migrations` no `workflow_dispatch`. Ela roda o job de migrations à mão,
  com a aprovação do dono e a trava de migration destrutiva ligada. Serve para aplicar o esquema quando o push na
  `main` não traz migration nova, como depois de um hotfix do próprio workflow (#55).
- O CI tem oito jobs obrigatórios, todos sem secret. As actions são só as do GitHub, fixadas por SHA.
- O keep-alive lê só com a chave publicável. Quem lê de fato é o cron-job.org (DD-072). O `keep-alive.yml` do GitHub
  continua no repositório, duas vezes por dia (DD-046), e o Orquestrador confere todo mês se o GitHub não o desligou
  pelos 60 dias sem atividade.

## Alternativas descartadas

- **Integração nativa com a production branch `main`.** Fica sem a aprovação do dono, sem diff e sem dump. Também
  publica o banco sem ordem com o app.
- **Primeiro `db push` sempre à mão pelo dono.** Deixa o caminho automático sem prova até a `v1.0.0`.
- **Token de acesso do Supabase no GitHub.** Dá acesso à conta, e a URL do banco basta.
- **Dump como artefato do Actions.** No repositório público, quem tem leitura baixa os artefatos.

## Consequências

- O `.claude/rules/supabase.md` mudou: a confirmação do dono é a aprovação no Environment, depois do ok da release.
- Migration que remove ou renomeia vai em duas releases.
- As sessões usam a conta do dono no `gh`. Para o GitHub, quem aprova e quem faz o merge são a mesma pessoa. Por isso:
  - o "Prevent self-review" do Environment fica desligado;
  - a aprovação de deploy pela API (`pending_deployments`) está negada no `.claude/settings.json`. Sessão nenhuma
    aprova deploy;
  - o `db reset` com `--remote` também está negado, e o `db push` e o `db dump` pedem confirmação.
- Se o keep-alive for desligado e ninguém perceber, o projeto pausa. Até o dono reativar, o app mostra a cópia dos
  dados publicada com o site (ADR-0012), e não o cache do service worker.

## O que a `v0.2.0` ensinou

O job de migrations falhou fechado duas vezes na `v0.2.0`, sem aplicar nada no banco de produção. As duas correções
foram hotfix na `main`, com o ok do dono. O detalhe está no `docs/plano/deploy.md`.

| PR | O defeito | A correção |
|---|---|---|
| #55 | O `PGSSLMODE: require` valia para toda conexão do CLI, inclusive a do banco de sombra que ele sobe no runner, sem TLS | O TLS vai só na URL da produção, com `?sslmode=require` |
| #57 | Fora do Claude Code, o CLI do Supabase escreve texto, e o job lia JSON. O passo também rodava com `bash -e`, sem `pipefail` | `--agent no --output-format json` nos comandos que o job lê, e `shell: bash` no job |

Os dois escaparam pelo mesmo motivo: a prova rodou dentro do Claude Code, e não no runner. O CLI detecta o agente pelas
variáveis de ambiente e muda a saída, e o shell da prova não era o do YAML. A regra virou o `.claude/rules/testes.md`:
o que roda no GitHub Actions se prova no runner, ou imitando ele, sem as variáveis de agente e com o shell do YAML.

A tag da `v0.2.0` não foi criada. A primeira tag com o esquema na produção é a `v0.2.1`.

Na aplicação do esquema, a trava de drift parou o job (A-016). A produção tinha duas peças que nenhuma migration cria: a
função `public.rls_auto_enable()`, um `event_trigger` com `security definer`, e o event trigger `ensure_rls`, em
`ddl_command_end`. As duas ligam a RLS em toda tabela nova do `public`. O dono decidiu trazê-las para as migrations
(DD-051):

- uma migration com timestamp anterior ao esquema recria as duas peças como estão na produção;
- a entrada `repair_applied` do `workflow_dispatch` marca essa migration como aplicada na produção, com a aprovação do
  dono no Environment;
- a prova roda no runner, como manda o `.claude/rules/testes.md`.

O `security definer` da `rls_auto_enable()` tem motivo: é o desenho do Supabase, e a migration copia a produção para a
trava de drift comparar igual. Pelo que a DevOps leu na produção, ela liga a RLS em toda tabela nova do `public`, na
mesma direção da regra do projeto.
