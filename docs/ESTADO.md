# Estado do projeto

Atualizado em 19/12/2026 pelo Orquestrador, depois da tag `v0.2.1` e da PR #64.

Este arquivo é a fonte para retomar o trabalho. A memória de cada sessão é só um atalho.

## Agora

- **Fase atual:** Fase 0 e Fase 1 fechadas no que é do Orquestrador. Fase 2 em andamento. A meta do dono é a v1.0 antes de
  10/01/2027.
- **No ar:** o app da v0.2.0, com o casco e as quatro abas, ainda sem ler o banco. O endereço é
  https://douglasproglima.github.io/copa-kart-metal/.
- **Banco de produção:** o esquema está aplicado, com as tabelas vazias até o admin cadastrar (run 50540925563). GET
  anônimo dá 200, e POST anônimo dá 401.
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
| T2.5, a tela Etapas, com o `ckm-stage-card` que também entra no Início | Auxiliar | a abrir |
| O tempo do axe da Classificação no iPhone, que estoura 30 s na máquina local | Desenvolvedor | a abrir |
| T2.8, o README da Fase 2 | Desenvolvedor | rascunho local, com os prints do Início e da Classificação |
| A T1.3 no ROADMAP e a rodada real no `deploy.md` | DevOps | a abrir |
| T1.4, o keep-alive | DevOps | #35, sai do rascunho agora |
| O CI que pula PR só de documentação | DevOps | a abrir |

## O caminho até a v1.0

1. A T2.5, a tela Etapas. A Regras (#62), o Início (#56), a Classificação (#52) e o erro de projeto pausado (#61) já
   entraram.
2. T2.7, o roteiro no Android e no iPhone com o dono. T2.8, o README da Fase 2 com os prints das quatro telas.
3. Release `v1.0.0`, com o ok do dono.

## Bloqueios

Nenhum.

## O que espera o dono

- Na T2.7: o roteiro no Android e no iPhone.
- O ok da release `v1.0.0`.
- Até 11/01/2027: o horário da tomada de tempo e a volta mais rápida do DC (Fase 3, "A confirmar").

## Decisões recentes do dono

- DD-049: o Dependabot só avisa. Uma sessão refaz a atualização com a conta do dono.
- DD-050: quem completa faz no mínimo 1 ponto, também depois do peso.
- DD-051: o que o Supabase cria por fora da migration entra por migration, e a produção marca a versão como aplicada.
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
| CI | Oito checks obrigatórios na `develop` e na `main`: lint, format, test, build, e2e, db-test, db-types e audit |
| Dependabot | Só avisa (DD-049). Ignora a versão principal do que é preso ao Angular |
| GitHub Pages | Publicado pelo `deploy.yml` a cada push na `main`, com smoke |
| Environment `supabase-production` | Dono como revisor, só a `main`, secret `SUPABASE_DB_URL` (Session pooler, porta 5432) |
| Variáveis do repositório | `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY` |
| Projeto de produção | ref `xndueknsmytkbqqvrlqr`, plano Free, sem a integração nativa do GitHub (DD-044) |
| Banco local | Portas 15320 a 15323, compartilhado entre as sessões |
| Keep-alive | Na #35, a ligar agora que o esquema está na produção (T1.4) |
