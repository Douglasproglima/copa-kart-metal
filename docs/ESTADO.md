# Estado do projeto

Atualizado em 20/12/2026 pelo Orquestrador, depois da release `v1.1.0`.

Este arquivo é a fonte para retomar o trabalho. A memória de cada sessão é só um atalho.

## Agora

- **Fase atual:** Fase 3 em andamento: a primeira etapa de verdade, em 16/01/2027 às 18:00. A `v1.2.0`, com os
  efeitos visuais, espera o voto do dono no protótipo (E1 a E6).
- **No ar:** a `v1.1.0`, em https://douglasproglima.github.io/copa-kart-metal/. Entraram os ajustes da auditoria de UX
  (U2, U3, U5, U6, U8, U11 e U12), o piloto como "Apelido (Nome)" (P1), a cópia dos dados quando o Supabase cai (F1),
  o ícone maskable leve (T1 e T2) e a rodada de qualidade do código (D2 a D5 e Q1 a Q5).
- **Banco de produção:** a migration do `first_name` aplicada pela release (run 50647993576, com o clique do dono). O
  campeonato de 2027 tem 30 pilotos com o apelido e ainda sem o primeiro nome, as 7 etapas no Kartódromo de Betim, com
  a Etapa 1 em 16/01/2027 às 18:00, e os 28 confirmados da Etapa 1.
- **Keep-alive:** o cron-job.org lê a produção às 4h e às 16h UTC (DD-072). O schedule do GitHub voltou a criar run,
  com atraso de horas: a primeira do `keep-alive.yml` saiu às 17h29 UTC de 20/12, verde (run 50656925677), e fechou a
  T1.4. Ele é a segunda leitura. A sonda saiu na #172.
- **Última release:** `v1.1.0`, no merge commit 5caacb5 da `main` (#158), com a tag e o Release. A `v1.0.1` foi
  absorvida por ela. A `v1.0.0` está no b7c741e.
- **Site de divulgação:** no ar em https://douglasproglima.github.io/copa-kart-metal-site/ (DD-055), com a `main`
  protegida pelo ruleset 30013909 e o check `check`. Publica também a cópia dos dados públicos em
  `dados/snapshot.json`, gerada à mão pelo dono depois de cada lançamento (DD-071). A última é de 20/12, 16h27 UTC.
- **Fluxo mais rápido (DD-106 e DD-107):** o teste local só do que mudou, o ROADMAP marcado pelo Orquestrador no
  merge, o merge automático na `develop` e a PR só de docs ou de `.claude` sem esperar o CI completo.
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
| U13, o pódio com empate na opção D (DD-075) | Desenvolvedor | #171 |
| O protótipo dos efeitos visuais da `v1.2.0`, E1 a E6, à espera do voto do dono. O fogo dos olhos saiu | Planejador | não se aplica |

Já na `develop` para a `v1.2.0`: o R1 (#165), o R2 com a data num formato só (#163, DD-074) e os nomes reais fora do
repositório (#164, #166, A-045).

## O caminho até a v1.2.0

1. O voto do dono nos efeitos E1 (escapamentos) a E6.
2. A DD dos efeitos e as tarefas divididas entre os dois Desenvolvedores.
3. Uma beta e a release.

## Bloqueios

Nenhum.

## O que espera o dono

- Rodar o script dos primeiros nomes no SQL Editor de produção e o Pages do site depois.
- Votar nos efeitos da `v1.2.0`: E1 (escapamentos) a E6.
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
- DD-063 a DD-073: a `v1.1.0`, os textos simples, o nome do piloto, a cópia à mão, o cron-job.org e o Q5.
- DD-074: a data com a hora num formato só. DD-075: o pódio com empate em etiqueta e lista.
- DD-106 e DD-107: o fluxo mais rápido.
- DD-060: o brasão maior. DD-061: os pilotos confirmados por etapa, sujeitos a alteração. DD-062: toda mudança de tela
  passa por um protótipo que o dono aprova.
- O Supabase local é um só para todas as sessões. Ninguém roda `db:reset` sem avisar, e quem para o banco é o
  Orquestrador (#49).

## Limites conhecidos

- O status 540 de projeto pausado tem a documentação do Supabase como fonte, mas o CORS dele não foi medido. O
  service worker não devolve o cache numa resposta HTTP de erro, então o caso pausado é coberto pela cópia do site
  (ADR-0012). A cópia só tem o dado do último Run workflow do dono.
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
| Keep-alive | O cron-job.org, às 4h e às 16h UTC (DD-072), com aviso de falha ao dono. O `keep-alive.yml` do GitHub é a segunda leitura, e o schedule roda com atraso de horas |
| Merge automático | Ligado no repositório (DD-106), usado só na `develop` |
