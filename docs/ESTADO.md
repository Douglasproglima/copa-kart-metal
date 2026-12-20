# Estado do projeto

Atualizado em 20/12/2026 pelo Orquestrador, com a `v1.1.0` em andamento na `develop`.

Este arquivo é a fonte para retomar o trabalho. A memória de cada sessão é só um atalho.

## Agora

- **Fase atual:** Fase 2 fechada com a `v1.0.0`. Fase 3 em andamento: a primeira etapa de verdade, em 16/01/2027 às
  18:00. A `v1.1.0` está em andamento e absorveu a `v1.0.1`: o U11 e o teste instável já estão na `develop`, e o
  dono escolheu uma release só, depois da beta.
- **No ar:** a `v1.0.0`, em https://douglasproglima.github.io/copa-kart-metal/. O app lê o campeonato de 2027, com
  as quatro telas, a abertura animada e a lista de confirmados.
- **Banco de produção:** o esquema com a `stage_entries`, aplicado pela release (run 50574446320, com o clique do dono).
  O campeonato de 2027 tem 30 pilotos só com o apelido, as 7 etapas, com a Etapa 1 em 16/01/2027 às 18:00, e os 28
  confirmados da Etapa 1. As 7 etapas estão no Kartódromo Internacional de Betim. O keep-alive lê a produção duas
  vezes por dia (#119), e a cópia do site lê de novo duas vezes por dia (ADR-0012).
- **Última release:** `v1.0.0`, no merge commit b7c741e da `main` (#109). A PR saiu da branch `release/v1.0.0`, com um
  merge da `main` que resolveu o conflito do `docs/plano/deploy.md` e ficou com a árvore da `develop`. A `v0.2.1` está
  no 53d1edf.
- **Site de divulgação:** no ar em https://douglasproglima.github.io/copa-kart-metal-site/ (DD-055), com a `main`
  protegida pelo ruleset 30013909 e o check `check`. Publica também a cópia dos dados públicos em
  `dados/snapshot.json`, às 6h13 e às 18h13 UTC (ADR-0012, #5 do site).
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
| F1, o app lê a cópia do site quando o Supabase falha (ADR-0012) | Desenvolvedor | a abrir |
| D2 a D5, os tokens e o Stylelint, e depois o U12, os textos simples (DD-065) | Auxiliar | a abrir |
| T1.4, o keep-alive agendado provado, com o ajuste do passo de leitura | DevOps | a abrir |
| A beta da `develop` 3c0dfb1 no Android do dono | DevOps | no ar |

Já na `develop` para a `v1.1.0`: U8 (#117), U2 (#122), T1 (#125), U11 (#128), U5 e U6 (#129), P1 (#130), U3
(#131), T2 (#132) e o teste instável (#113).

## O caminho até a v1.1.0

1. O F1, o D2 a D5 e o U12.
2. Uma beta final no Android do dono, com o roteiro do ícone maskable.
3. Release `v1.1.0`, com o ok do dono e o clique dele no Environment para a migration do primeiro nome.
4. O dono lança os primeiros nomes pelo Table Editor.

## Bloqueios

Nenhum.

## O que espera o dono

- Testar a beta da `develop` no Android, com o link que a DevOps mandou.
- Marcar no painel os dois confirmados que faltam na Etapa 1, quando o grupo fechar.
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

- O status 540 de projeto pausado tem a documentação do Supabase como fonte, mas o CORS dele não foi medido. O
  service worker não devolve o cache numa resposta HTTP de erro, então o caso pausado é coberto pela cópia do site
  (ADR-0012), que entra com o F1.
- O serviço de resultados não pagina. O `max_rows` do Supabase é 1000, e um campeonato de 35 pilotos e 7 etapas tem 245
  linhas.

## Ambiente

| O quê | Estado |
|---|---|
| Versão do Node | 26 (LTS) |
| Branches | `develop` (padrão, só squash) e `main` (produção), por ruleset, sem bypass |
| CI | Dez checks obrigatórios na `develop` e na `main`: changes, lint, format, test, build, e2e, db-test, db-types, audit e fechamento. Numa PR só de documentação, o job `changes` pula os oito primeiros (#72) |
| Dependabot | Só avisa (DD-049). Ignora a versão principal do que é preso ao Angular |
| GitHub Pages | Publicado pelo `deploy.yml` a cada push na `main`, com smoke |
| Environment `supabase-production` | Dono como revisor, só a `main`, secret `SUPABASE_DB_URL` (Session pooler, porta 5432) |
| Variáveis do repositório | `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY` |
| Projeto de produção | ref `xndueknsmytkbqqvrlqr`, plano Free, sem a integração nativa do GitHub (DD-044) |
| Banco local | Portas 15320 a 15323, compartilhado entre as sessões |
| Keep-alive | Duas vezes por dia, às 0h43 e às 12h43 UTC (#119). A T1.4 fecha depois da primeira rodada agendada verde. O alerta de falha chega ao e-mail do dono, provado pela sonda de 20/12 |
