# Estado do projeto

Atualizado em 20/12/2026 pelo Orquestrador, depois da PR #105.

Este arquivo é a fonte para retomar o trabalho. A memória de cada sessão é só um atalho.

## Agora

- **Fase atual:** Fase 0 e Fase 1 fechadas. Fase 2 com as quatro telas, a abertura animada, o roteiro nos celulares, os
  ajustes da auditoria de UX (U1, U4, U7 e A3) e a lista de confirmados (T2.9) feitos. Faltam o brasão maior (U11) e
  o teste instável do axe. A meta do dono é a v1.0 antes de
  10/01/2027.
- **No ar:** o app da v0.2.0, com o casco e as quatro abas, ainda sem ler o banco. O endereço é
  https://douglasproglima.github.io/copa-kart-metal/.
- **Banco de produção:** o esquema está aplicado (run 50540925563), e o campeonato de 2027 está cadastrado: 28 pilotos
  só com o apelido e as 7 etapas, com a Etapa 1 em 16/01/2027 às 18:00 (T3.1, falta o app publicado mostrar). O keep-alive
  lê a produção uma vez por dia (#35).
- **Última release:** `v0.2.1`, no commit 53d1edf da `main`. É a v0.2.0 (#51) mais três hotfixes, com o ok do dono:
  o TLS do banco de sombra (#55), a saída do CLI fora do modo agente (#57), e a função `rls_auto_enable()` com o event
  trigger `ensure_rls`, que a produção já tinha e que entraram por migration com a entrada `repair_applied` (#63,
  DD-051). A #64 levou os três para a `develop`.
- **Site de divulgação:** no ar em https://douglasproglima.github.io/copa-kart-metal-site/ (DD-055), com a `main`
  protegida pelo ruleset 30013909 e o check `check`.
- **Fechamento obrigatório (DD-058):** a skill `/fechar-tarefa`, o hook que nega o `gh pr create` sem a seção
  "Fechamento" (#92, #95, #97) e o check `fechamento` do CI (#94, #99), obrigatório na `develop` e na `main`. Ele roda em
  `pull_request_target`, liberado só para o `fechamento.yml` pela policy de Actions 36505. O repositório apaga a branch
  remota no merge.
- **Lição registrada no `docs/plano/deploy.md`:** o que depende do runner do GitHub se prova no runner, sem as
  variáveis de agente do Claude Code e com o mesmo shell do YAML.

## As sessões

| Sessão | Papel |
|---|---|
| `PLANEJADOR-KART-METAL-1.0` | O plano, os ADRs e o `.claude/` |
| `DESENVOLVEDOR-KART-METAL-1.0` | O app, o `packages/shared` e o banco local |
| `DESENVELVEDOR-AUXILIAR-KART-METAL-1.0` | O segundo Desenvolvedor (DD-048) |
| `DEVOPS-KART-METAL` | O deploy e a integração (DD-039) |
| `ORQUESTRADOR-KART-METAL-1.0` | A auditoria, o merge, o GitHub, a fila e este arquivo |

## Em andamento

| Tarefa | Sessão | PR |
|---|---|---|
| O teste instável do axe da Classificação, aba Por etapa, no iPhone | Auxiliar | a abrir |
| U11, o brasão maior na abertura (DD-060) | Auxiliar | a abrir |

## O caminho até a v1.0

1. O teste instável e o U11.
2. Uma beta com os dados reais de 2027, pelo túnel da DevOps, no Android do dono.
3. Release `v1.0.0`, com o ok do dono. A release leva a migration da `stage_entries` (T2.9): criação de tabela, sem
   dump, com o clique do dono no Environment `supabase-production`.
4. Depois: a T3.1 fecha quando o app publicado mostrar a Etapa 1, e o site troca os prints pelos da v1.0.

## Bloqueios

Nenhum.

## O que espera o dono

- Testar a beta nova no Android.
- O ok da release `v1.0.0` e o clique no Environment `supabase-production`.
- Até 11/01/2027: o horário da tomada de tempo e a volta mais rápida do DC (Fase 3, "A confirmar").

## Decisões recentes do dono

- DD-049: o Dependabot só avisa. Uma sessão refaz a atualização com a conta do dono.
- DD-050: quem completa faz no mínimo 1 ponto, também depois do peso.
- DD-051: o que o Supabase cria por fora da migration entra por migration, e a produção marca a versão como aplicada.
- DD-052: só o cartão da próxima etapa brilha, e a Final se destaca pelo selo laranja.
- DD-053: o piloto novo do meio do ano entra como piloto da Copa ou convidado, caso a caso.
- DD-054: a abertura animada de 2,5 s, com o brasão sem fundo no ícone "any".
- DD-055: a sessão `SITE-COPA-KART-METAL` cuida do site de divulgação, num repositório próprio.
- DD-056: a triagem da auditoria de UX. DD-057: a abertura de 4 s. DD-058: o fechamento obrigatório.
- DD-060: o brasão maior. DD-061: os pilotos confirmados por etapa, sujeitos a alteração. DD-062: toda mudança de tela
  passa por um protótipo que o dono aprova.
- O Supabase local é um só para todas as sessões. Ninguém roda `db:reset` sem avisar, e quem para o banco é o
  Orquestrador (#49).

## Limites conhecidos

- O status 540 de projeto pausado tem a documentação do Supabase como fonte, mas o CORS dele não foi medido. Se o
  navegador esconder o 540, o piloto vê "sem internet".
- O serviço de resultados não pagina. O `max_rows` do Supabase é 1000, e um campeonato de 35 pilotos e 7 etapas tem 245
  linhas.

## Ambiente

| O quê | Estado |
|---|---|
| Versão do Node | 26 (LTS) |
| Branches | `develop` (padrão, só squash) e `main` (produção), por ruleset, sem bypass |
| CI | Nove checks obrigatórios na `develop` e na `main`: lint, format, test, build, e2e, db-test, db-types, audit e fechamento. Numa PR só de documentação, o job `changes` pula os oito primeiros (#72) |
| Dependabot | Só avisa (DD-049). Ignora a versão principal do que é preso ao Angular |
| GitHub Pages | Publicado pelo `deploy.yml` a cada push na `main`, com smoke |
| Environment `supabase-production` | Dono como revisor, só a `main`, secret `SUPABASE_DB_URL` (Session pooler, porta 5432) |
| Variáveis do repositório | `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY` |
| Projeto de produção | ref `xndueknsmytkbqqvrlqr`, plano Free, sem a integração nativa do GitHub (DD-044) |
| Banco local | Portas 15320 a 15323, compartilhado entre as sessões |
| Keep-alive | Diário às 9h17 UTC (#35). A T1.4 fecha depois da primeira rodada agendada verde |
