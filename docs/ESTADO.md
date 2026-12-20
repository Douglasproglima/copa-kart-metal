# Estado do projeto

Atualizado em 20/12/2026 pelo Orquestrador, depois da PR #84 e da auditoria de UX do dono.

Este arquivo é a fonte para retomar o trabalho. A memória de cada sessão é só um atalho.

## Agora

- **Fase atual:** Fase 0 e Fase 1 fechadas. Fase 2 com as quatro telas, a abertura animada e o roteiro nos celulares
  feitos, e os últimos ajustes da auditoria de UX em andamento. A meta do dono é a v1.0 antes de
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
| U4, o detalhe do piloto com a posição e o bônus por etapa | Desenvolvedor | a abrir |
| A3, a versão 1.0.0 nos `package.json` | Desenvolvedor | a abrir |
| U1, o nome do campeonato cadastrado no Início | Auxiliar | a abrir |
| U7, o selo de peso cinza na etapa cancelada | Auxiliar | a abrir |
| DD-056, a triagem da auditoria de UX, e os ajustes para depois da v1.0 no ROADMAP | Planejador | a abrir |
| A abertura animada no celular do dono, pelo túnel de prova | DevOps e dono | túnel no ar |
| O GitHub Pages do site de divulgação, no repositório `copa-kart-metal-site` (DD-055) | DevOps | a abrir |

## O caminho até a v1.0

1. As quatro PRs da auditoria de UX (U1, U4, U7 e A3).
2. O dono vê a abertura animada no celular.
3. Release `v1.0.0`, com o ok do dono. Depois, a T3.1 fecha quando o app publicado mostrar a Etapa 1.

## Bloqueios

Nenhum.

## O que espera o dono

- Ver a abertura animada no celular, pelo endereço de prova da DevOps.
- O ok da release `v1.0.0`.
- Até 11/01/2027: o horário da tomada de tempo e a volta mais rápida do DC (Fase 3, "A confirmar").

## Decisões recentes do dono

- DD-049: o Dependabot só avisa. Uma sessão refaz a atualização com a conta do dono.
- DD-050: quem completa faz no mínimo 1 ponto, também depois do peso.
- DD-051: o que o Supabase cria por fora da migration entra por migration, e a produção marca a versão como aplicada.
- DD-052: só o cartão da próxima etapa brilha, e a Final se destaca pelo selo laranja.
- DD-053: o piloto novo do meio do ano entra como piloto da Copa ou convidado, caso a caso.
- DD-054: a abertura animada de 2,5 s, com o brasão sem fundo no ícone "any".
- DD-055: a sessão `SITE-COPA-KART-METAL` cuida do site de divulgação, num repositório próprio.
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
| CI | Oito checks obrigatórios na `develop` e na `main`: lint, format, test, build, e2e, db-test, db-types e audit. Numa PR só de documentação, o job `changes` pula os oito (#72) |
| Dependabot | Só avisa (DD-049). Ignora a versão principal do que é preso ao Angular |
| GitHub Pages | Publicado pelo `deploy.yml` a cada push na `main`, com smoke |
| Environment `supabase-production` | Dono como revisor, só a `main`, secret `SUPABASE_DB_URL` (Session pooler, porta 5432) |
| Variáveis do repositório | `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY` |
| Projeto de produção | ref `xndueknsmytkbqqvrlqr`, plano Free, sem a integração nativa do GitHub (DD-044) |
| Banco local | Portas 15320 a 15323, compartilhado entre as sessões |
| Keep-alive | Diário às 9h17 UTC (#35). A T1.4 fecha depois da primeira rodada agendada verde |
