# Estado do projeto

Atualizado em 19/12/2026 pelo Orquestrador, depois do merge da PR #56.

Este arquivo é a fonte para retomar o trabalho. A memória de cada sessão é só um atalho.

## Agora

- **Fase atual:** Fase 0 fechada, Fase 1 no fim e Fase 2 em andamento. A meta do dono é a v1.0 antes de 10/01/2027.
- **No ar:** o app da v0.2.0, com o casco e as quatro abas, ainda sem ler o banco. O endereço é
  https://douglasproglima.github.io/copa-kart-metal/.
- **Última release com tag:** `v0.1.0` (#38). A `v0.2.0` (#51) foi mergeada na `main` sem tag, porque o job
  `migrations` falhou fechado duas vezes, sem aplicar nada. Os dois defeitos eram do workflow e foram corrigidos por
  hotfix com o ok do dono: o TLS do banco de sombra (#55) e a saída do CLI fora do modo agente (#57). A tag vai ser a
  `v0.2.1`, depois da aplicação na produção.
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
| Aplicar o esquema na produção (`apply_migrations`) | DevOps, com a aprovação do dono | run 50536214257 |
| O casco ligado à store: aviso offline com a hora, contexto do cabeçalho, erro de projeto pausado | Auxiliar | #53 |
| T2.6, a tela Regras, e T2.5, a tela Etapas | Auxiliar | a abrir |
| O erro de projeto pausado no Início e na Classificação | Desenvolvedor | a abrir, depois da #53 |
| T2.8, o README da Fase 2 | Desenvolvedor | rascunho local, espera as telas |
| T1.4, o keep-alive | DevOps | #35, rascunho até o esquema estar na produção |

## O caminho até a v1.0

1. O dono aprova a aplicação do esquema. A DevOps confere a produção. Tag `v0.2.1` e a PR da `main` para a `develop`.
2. A #35 sai do rascunho e o keep-alive liga. A DevOps marca a T1.3 e a T1.4.
3. A #53, a T2.6, a T2.5 e o ajuste do erro de projeto pausado. Depois, a troca do card do Início pelo `ckm-stage-card`
   da T2.5.
4. T2.7, o roteiro no Android e no iPhone com o dono. T2.8, o README da Fase 2 com os prints das quatro telas.
5. Release `v1.0.0`, com o ok do dono.

## Bloqueios

Nenhum. A aplicação do esquema espera só o clique do dono.

## O que espera o dono

- Aprovar a aplicação do esquema na run 50536214257 (Review deployments, `supabase-production`).
- Na T2.7: o roteiro no Android e no iPhone.
- O ok da release `v1.0.0`.
- Até 11/01/2027: o horário da tomada de tempo e a volta mais rápida do DC (Fase 3, "A confirmar").

## Decisões recentes do dono

- DD-049: o Dependabot só avisa. Uma sessão refaz a atualização com a conta do dono.
- DD-050: quem completa faz no mínimo 1 ponto, também depois do peso.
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
| Keep-alive | Não existe ainda (T1.4) |
