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
- O CI tem oito jobs obrigatórios, todos sem secret. As actions são só as do GitHub, fixadas por SHA.
- O keep-alive roda uma vez por dia, só com a chave publicável (DD-046). O Orquestrador confere todo mês se o GitHub
  não o desligou pelos 60 dias sem atividade.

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
- Se o keep-alive for desligado e ninguém perceber, o projeto pausa, e o app mostra o cache até o dono reativar.
