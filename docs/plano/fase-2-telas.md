# Fase 2: as quatro telas e a v1.0.0

Meta: 08/01/2027, antes do prazo do dono (10/01/2027). A fase fecha com a release `v1.0.0`, que publica as quatro telas
lendo o banco de produção, abrindo sem internet com o último dado e avisando quando há versão nova.

Começa com a Fase 1 mergeada: o esquema (T1.1), a apuração (T1.2) e o banco de produção (T1.3).

As regras de visual estão no `.claude/rules/design-system.md`. As de PWA, no `.claude/rules/pwa-github-pages.md`. O que
cada tela mostra vem do `FRONTEND_ANGULAR.md` §3 da pasta de planejamento do dono, com as decisões de 19/12/2026. A
seção "De onde veio cada parte", no fim, liga cada trecho à origem.

## Ordem e paralelo

```text
T2.1 (dados) ──┐
               ├── T2.5 (Etapas) ── T2.3 (Início) ──┐
T2.2 (casco) ──┤                                    ├── T2.7 (aparelho) ── T2.8 (README) ── v1.0.0
               └── T2.4 (Classificação) ── T2.6 (Regras)
```

- A T2.1 e a T2.2 não tocam nenhum arquivo em comum e andam em duas sessões de Desenvolvedor.
- Depois, cada sessão pega uma trilha. Uma faz a T2.5 e a T2.3, porque o Início usa o `ckm-stage-card` da tela de
  Etapas. A outra faz a T2.4 e a T2.6.
- Na prática, a T2.3 entrou antes da T2.5 (#56), com um card próprio da tela. A T2.5 troca esse card pelo
  `ckm-stage-card`.
- Nenhuma tarefa desta fase mexe no `package.json`. Se uma precisar, diz na PR e avisa a outra sessão.

## T2.1 · feat(web): os dados no app

Toca: `apps/web/src/environments/**`, `apps/web/angular.json` (as configurações de build), `apps/web/src/app/data/**`,
`apps/web/src/app/state/**`, `apps/web/ngsw-config.json`, `apps/web/e2e/support/**`.

As camadas, a direção das dependências e o que testar estão no `.claude/rules/arquitetura.md`.

A configuração do Supabase, que a Fase 0 deixou para cá:

- Um arquivo de ambiente por configuração de build, com a URL do projeto e a chave publicável.
- `development` e `e2e` apontam para o Supabase local. `production` aponta para o projeto de produção. A configuração
  `e2e` é igual à de produção, com o banco local, porque teste nunca aponta para produção.
- A chave publicável fica no código, por desenho. A chave secreta nunca entra no repositório.

A leitura:

- Um serviço por recurso: campeonato, pilotos, etapas e resultados. O serviço é o único lugar que conhece a URL do REST
  e o formato da resposta (`.claude/rules/frontend-angular.md`).
- A leitura é pelo REST do Supabase, com o `HttpClient` e o cabeçalho `apikey`. Ela não precisa de um cliente do
  Supabase: são só `GET`, e o `HttpTestingController` testa.
- Primeiro o campeonato atual (`is_current`). Depois os pilotos, as etapas e os resultados dele.
- Um estado em Signals junta os quatro e calcula a classificação com o `computeStandings` de `packages/shared`. Quem
  converte o peso do banco em décimos (`Math.round(weight * 10)`, ADR-0003) é o serviço de etapas.
- O estado expõe os três estados da tela: carregando, com dado (e de quando ele é), e erro.
- "De quando é o dado" vem do cabeçalho `Date` da resposta. Ele continua certo quando a resposta sai do cache do
  service worker.

O cache:

- Um `dataGroup` no `ngsw-config.json` para `<projeto>/rest/v1/**`, com `freshness`, `timeout` curto e `maxAge` de dias.
  O `version` começa em 1 e sobe quando o formato da resposta mudar.

O e2e:

- O job `e2e` do CI passa a subir o Supabase local com o seed antes de rodar, porque a partir daqui o app lê o banco.
  Essa parte é do DevOps (DD-039), no `.github/workflows/ci.yml`, numa PR que entra antes da T2.1 ou junto dela.

Pronto quando:

- `npm test` cobre os quatro serviços e o estado com o `HttpTestingController`: o dado chegando, o campeonato sem
  etapas, nenhum campeonato atual, o erro de rede e o projeto pausado. A PR traz a saída.
- Um e2e no projeto `android`, com o seed, lê o campeonato atual. Com `context.setOffline(true)` e a página recarregada,
  o dado continua na tela.
- O `grep` pela chave secreta e por `service_role` no `dist` e no repositório volta vazio. A PR mostra o comando.
- O cabeçalho `apikey` é provado fora do banco local, que não o valida (A-013):
  - o teste de cada serviço de `data/`, com o `HttpTestingController`, confere o `apikey` em toda requisição;
  - no e2e, uma rota do Playwright (`page.route`) responde 401 a qualquer chamada a `/rest/v1/` sem o `apikey`, como a
    produção faz. O e2e passa com ela ligada.

## T2.2 · feat(web): o casco do app

Toca: `apps/web/src/app/app.routes.ts`, `apps/web/src/app/app.config.ts`, `apps/web/src/app/layout/**`,
`apps/web/src/app/ui/**` (só os componentes listados aqui), `apps/web/src/assets/icons/**`,
`apps/web/public/brand/**`, `scripts/generate-brand.mjs`, `scripts/generate-icons.mjs`, `scripts/assets/**`.

As camadas, a direção das dependências e o que testar estão no `.claude/rules/arquitetura.md`.

- Rotas com `loadComponent`: `/inicio`, `/classificacao`, `/etapas` e `/regras`. A raiz e qualquer caminho desconhecido
  vão para `/inicio`. Cada rota troca o `<title>`.
- `ckm-app-header`: o wordmark à esquerda e o contexto à direita, como "Após a Etapa 3". Sem etapa concluída, o
  contexto fica vazio.
- `ckm-bottom-nav`: Início, Classificação, Etapas e Regras, com os ícones de `docs/plano/apoio/icones/ui/` levados para
  `apps/web/src/assets/icons/`.
- Os estados comuns às quatro telas:
  - `ckm-skeleton`, para carregando;
  - `ckm-empty-state`, com o brasão, para quando não há campeonato atual ou ele ainda não tem dado;
  - a tela de erro. Para o projeto pausado, ela diz em linguagem de pista que o servidor do campeonato está dormindo e
    pede para tentar de novo em instantes.
- O brasão: `scripts/generate-brand.mjs` converte `docs/plano/apoio/marca/logo-oficial.png` em
  `apps/web/public/brand/brasao.webp`, no tamanho que a tela usa em 2x. Ele aparece na tela de abertura e no estado
  vazio (DD-021), nunca abaixo de 160 px. O pack de ilustrações não entra.
- A tela de abertura: o brasão no centro, enquanto o primeiro dado carrega. Na v1.0.0 ela ganha a animação da DD-054,
  descrita no `ckm-splash` do `.claude/rules/design-system.md`.
- As fontes dos ícones do app: os dois JPG de `docs/plano/apoio/icones/` vão para `scripts/assets/`, e o
  `scripts/generate-icons.mjs` passa a ler de lá. O `npm run icons` roda de novo, e a PR diz o peso de cada PNG. Hoje o
  `icon-512.png` e o `icon-maskable-512.png` têm 427 KB cada. Se der para reduzir sem perder a arte, reduz.
- Os três avisos de PWA:
  - `ckm-offline-banner`: "Sem internet. Mostrando os dados de [dia e hora]", com o horário do cabeçalho `Date`;
  - `ckm-update-banner`: aparece quando o `SwUpdate.versionUpdates` dá `VERSION_READY`, e recarrega quando o piloto
    toca em "Atualizar". O app também procura versão nova no `visibilitychange`, porque o iPhone suspende o app em vez
    de fechar;
  - `ckm-install-prompt`: no Android, usa o `beforeinstallprompt`. No Safari do iPhone, e só quando o app ainda não está
    instalado (`navigator.standalone` falso), mostra o passo a passo do Compartilhar e "Adicionar à Tela de Início".
- `ckm-weight-badge`, porque a Classificação, as Etapas e o Início usam: "Peso 1,2x", com vírgula (DD-018).

Pronto quando:

- O e2e passa nos dois projetos: as quatro rotas abrem pela barra inferior, uma rota funda abre direto, e a aba ativa
  tem `aria-current="page"`.
- O axe passa em 390x844 e nada rola na horizontal em 320 px.
- O estado vazio aparece com o banco local sem campeonato atual. A PR traz o print.
- O `brasao.webp` tem o peso medido na PR, e a tela de abertura aparece num print em 390x844.
- O `npm run icons` passa lendo de `scripts/assets/`, com os PNG sem metadado.
- O aviso de instalação do iPhone tem teste de componente para os dois casos: no Safari e fora dele.

## T2.3 · feat(web): a tela Início

Toca: `apps/web/src/app/features/inicio/**`, `apps/web/src/app/ui/countdown/**`.

As camadas, a direção das dependências e o que testar estão no `.claude/rules/arquitetura.md`.

- A próxima etapa: a primeira `upcoming` com data, pela ordem do número. O card mostra o número, o título, o local, o
  peso e a contagem regressiva (`ckm-countdown`, em dias, horas e minutos, atualizando a cada 60 s). A Final se
  destaca pelo selo laranja do peso, sem brilho (DD-052).
- Etapa futura sem data: o card mostra "Data a definir" e não tem contagem.
- Um atalho para a Classificação.
- O selo "Descarte ativo", quando o descarte já vale (ADR-0008).
- Campeonato sem etapa futura: o card diz que o campeonato terminou e leva à Classificação.

Pronto quando:

- O e2e com o seed mostra a próxima etapa, com o peso e a contagem, nos dois projetos.
- O teste de componente cobre a etapa sem data, a Final e o campeonato encerrado.
- O axe passa em 390x844 e nada rola na horizontal em 320 px. A PR traz o print de cada projeto.

## T2.4 · feat(web): a tela Classificação

Toca: `apps/web/src/app/features/classificacao/**`, `apps/web/src/app/ui/segmented-tabs/**`,
`apps/web/src/app/ui/ranking-row/**`, `apps/web/src/app/ui/discard-badge/**`.

As camadas, a direção das dependências e o que testar estão no `.claude/rules/arquitetura.md`.

O modelo visual é `docs/plano/referencias/05-tela-classificacao-proposta.png`.

- Duas abas, Geral e Por etapa (DD-017).
- Acima da lista, o card da próxima corrida com o `ckm-weight-badge`.
- **Geral**, com o descarte aplicado. Cada linha (`ckm-ranking-row`) mostra:
  - a posição, com o selo "empate" quando o sorteio ainda não saiu (DD-015);
  - a variação ▲/▼ com o número, contra a classificação depois da etapa concluída anterior. Na primeira etapa não há
    seta, e etapa cancelada não conta como anterior (DD-016);
  - o apelido e os pontos inteiros;
  - os selos de bônus da última etapa concluída (DD-031): "Pole +2" e "Volta + rápida +2" (DD-029).
- O selo "Descarte ativo" aparece uma vez, no topo da lista, quando o descarte já vale. Ele não se repete na linha
  (DD-030).
- Tocar numa linha abre, na própria lista, os pontos do piloto em cada etapa, com a etapa descartada riscada. Não há
  tela nova de piloto (DD-032).
- **Por etapa**: escolher uma etapa concluída. A lista mostra a posição na etapa, o apelido, os pontos da etapa e os
  bônus. Quem não completou aparece como "Não completou". A etapa cancelada não aparece para escolher.

Pronto quando:

- O e2e com o seed confere a ordem e os pontos das cinco primeiras linhas da Geral contra o `computeStandings`, nos dois
  projetos.
- O empate sem sorteio do seed aparece com o selo "empate" e a mesma posição.
- O teste de componente cobre a seta para cima, para baixo e sem mudança, e o `aria-label` de cada uma.
- O axe passa em 390x844 e nada rola na horizontal em 320 px. A PR traz os prints das duas abas.

## T2.5 · feat(web): a tela Etapas

Toca: `apps/web/src/app/features/etapas/**`, `apps/web/src/app/ui/stage-card/**` e o card de
`apps/web/src/app/features/inicio/**`.

O Início entrou antes desta tarefa, com um card próprio (#56). Esta tarefa cria o `ckm-stage-card` e troca o card do
Início por ele, para a etapa ter um desenho só nas duas telas.

As camadas, a direção das dependências e o que testar estão no `.claude/rules/arquitetura.md`.

- Todas as etapas do campeonato atual, na ordem do número. Não são sempre 7.
- Cada `ckm-stage-card` mostra:
  - o número e o título;
  - a data e a hora com o locale `pt-BR` e o fuso `America/Sao_Paulo`, ou "Data a definir";
  - o local;
  - o peso, "Peso 1,2x";
  - a situação: a próxima, concluída com o apelido do vencedor, ou "Cancelada" sem vencedor (DD-014).
- Só o card da próxima etapa brilha. A Final se destaca pelo selo laranja do peso (DD-052).

Pronto quando:

- O e2e com o seed mostra as 7 etapas do campeonato atual, com a cancelada e a sem data, nos dois projetos.
- O teste de componente cobre cada situação e a data formatada às 18:00 de São Paulo.
- O axe passa em 390x844 e nada rola na horizontal em 320 px. A PR traz o print.

## T2.6 · feat(web): a tela Regras

Toca: `apps/web/src/app/features/regras/**`.

As camadas, a direção das dependências e o que testar estão no `.claude/rules/arquitetura.md`.

- A tabela de pontos do campeonato atual (DD-019):
  - uma coluna por peso distinto, na ordem do peso, com a coluna da Final indicada;
  - uma linha por posição, até o número de pilotos do campeonato;
  - os valores saem do `stagePoints` de `packages/shared`, nunca de uma tabela escrita à mão.
- Embaixo, o texto do bônus, do descarte e do desempate, a partir do `docs/plano/regulamento.md`, sem número fixo
  além dos da regra (DD-020).
- Em 320 px, a tabela não rola na horizontal: a coluna da posição fica fixa e as colunas de peso se ajustam. Se não
  couber, a tabela vira uma lista por peso.

Pronto quando:

- O e2e com o seed confere a linha do 1º e a do 30º contra a tabela de 2027 do ADR-0008, nos dois projetos.
- O teste de componente cobre um campeonato com 4 pesos e um sem Final.
- O axe passa em 390x844 e nada rola na horizontal em 320 px. A PR traz o print.

## T2.7 · O roteiro no aparelho de verdade

Quem faz: o dono, com o Orquestrador. Começa depois da T2.3 a T2.6 mergeadas, com o build publicado por uma release
candidata ou servido pela máquina do dono na rede local.

O roteiro do `.claude/rules/testes.md`, com um print de cada passo:

1. No Android, pelo Chrome: instalar, abrir pelo ícone, conferir que abre sem a barra do navegador.
2. No iPhone, pelo Safari: Compartilhar, "Adicionar à Tela de Início", abrir pelo ícone, conferir a área segura no topo
   e na base.
3. Nos dois: modo avião, abrir o app, ver a classificação e o aviso de quando ela foi atualizada.
4. Publicar uma versão nova e ver o aviso de atualização nos dois.
5. Lançar um resultado no Table Editor e medir quanto tempo leva até aparecer no celular, com o app aberto e com o app
   fechado. O número vai para o guia do admin no README.

Pronto quando: os prints dos cinco passos estão no relatório ao Orquestrador, e o tempo do passo 5 está medido.

## T2.8 · docs: o README da Fase 2

Toca: `README.md`, `docs/images/**`.

- Os prints das quatro telas em 390x844, com o seed fictício.
- "Instalar no celular", com o passo a passo do Android e do iPhone.
- No guia do admin, o tempo medido na T2.7.
- As limitações que continuam verdade.

Pronto quando: o README renderizado no GitHub foi conferido, sem imagem nem link quebrado, e a PR traz o print.

## T2.9 · feat: os pilotos confirmados da próxima etapa

Toca: `supabase/migrations/`, `supabase/seed.sql`, `supabase/tests/`, `packages/shared/src/database.types.ts`,
`apps/web/src/app/data/`, `apps/web/src/app/state/`, `apps/web/src/app/ui/stage-card/**` e o card da próxima etapa
do Início.

O pedido do dono é a DD-061. O protótipo está em
https://claude.ai/artifact/5QmNkipkU73727tpdwf8iR, e a tarefa só vai ao Desenvolvedor depois que o dono
opinar nele (DD-062). As camadas e o que testar estão no `.claude/rules/arquitetura.md`.

- O banco: uma tabela `stage_entries`, com a etapa, o piloto e `confirmed`.
  - O piloto e a etapa são do mesmo campeonato, pelas chaves compostas que `drivers` e `stages` já têm.
  - Uma linha por piloto e etapa.
  - `created_at`, `updated_at` e o gatilho `set_updated_at`, como nas outras tabelas.
  - RLS ligada na mesma migration, só com leitura para `anon` e `authenticated`.
- O admin tira um piloto da lista desmarcando `confirmed`, e não apagando a linha. Assim a hora da última mudança
  vale também para quem saiu.
- O guia do admin no README ganha o passo de marcar, em cada etapa, quem está confirmado e quem saiu.
- A hora do "Atualizada em" é o maior `updated_at` das linhas da etapa, no formato pt-BR e no fuso de São Paulo.
- O card da próxima etapa, no Início e na tela Etapas:
  - mostra "N pilotos confirmados", com o número em `--ckm-accent`;
  - tem um `<button>` de 48 px com `aria-expanded` que abre e fecha a lista;
  - a lista tem os apelidos dos confirmados, em ordem alfabética, em duas colunas;
  - abaixo da lista vem "Lista sujeita a alteração. Atualizada em <data>, <hora>h.", em `--ckm-text-secondary`.
- Etapa sem nenhum confirmado: o card não mostra a linha dos confirmados.
- O seed ganha confirmados fictícios na próxima etapa do campeonato atual, com um piloto desmarcado.
- O que a migration nova exige, pelo `.claude/rules/supabase.md`:
  - a RLS ligada na mesma migration, só com a política de leitura;
  - os três testes pgTAP cobrindo a `stage_entries`: RLS ligada, leitura anônima e nenhuma escrita anônima;
  - o `db:types` regenerado, sem diferença depois do commit;
  - o `version` do `dataGroup` do service worker sobe, se o formato de uma resposta que o app já lê mudar.

Pronto quando:

- O `db:reset`, o `db:test` com a RLS da tabela nova e o `db:types` sem diferença.
- O teste do serviço confere o pedido, a conversão e o desmarcado fora da lista.
- O teste do card cobre a lista aberta, a fechada, e a etapa sem confirmados.
- O e2e com o seed abre a lista nos dois projetos. O axe passa em 390x844, e nada rola na horizontal em 320 px.
- A PR traz o print do card aberto e diz ao dono o que muda para o admin no painel.
- Na release, a migration chega à produção pelo `deploy.yml` (ADR-0011). É criação de tabela, não destrutiva, e não
  pede o dump. Pede o clique do dono no Environment `supabase-production`, além do ok da release na conversa.

## O que não entra nesta fase

- A importação do resultado do site do kartódromo (DD-028).
- O pack de ilustrações (DD-021).
- Tema claro, login, tela de edição e notificação (prompt §1).

## A fase fecha quando

- As tarefas T2.1 a T2.9 estão mergeadas, ou feitas, no caso da T2.7, cada uma com o "Pronto quando" conferido pelo
  Orquestrador.
- A release `v1.0.0` está na `main`, com o ok do dono, a tag e o GitHub Release. O Orquestrador usou as quatro telas no
  app publicado.
- O Planejador removeu de `docs/plano/apoio/` as cópias que chegaram ao destino.

## De onde veio cada parte

| Parte deste plano | Origem | O que mudou |
|---|---|---|
| As quatro rotas e o fluxo serviço, estado e tela | `FRONTEND_ANGULAR.md` §2 e §3, prompt §4 | O `championship-rules.json` saiu (ADR-0003). O estado lê primeiro o campeonato atual (ADR-0001) |
| T2.1, o cache | `FRONTEND_ANGULAR.md` §1, `.claude/rules/pwa-github-pages.md` | "De quando é o dado" pelo cabeçalho `Date` |
| T2.2, os três estados e o texto do projeto pausado | `FRONTEND_ANGULAR.md` §3, último parágrafo | O estado vazio ganhou o brasão (DD-021) |
| T2.2, os avisos de PWA | `DESIGN_SYSTEM.md` §6.12, prompt §4 | Nada |
| T2.3, Início | `FRONTEND_ANGULAR.md` §3, linha `/inicio` | "Data a definir" e o campeonato encerrado |
| T2.4, Classificação | `FRONTEND_ANGULAR.md` §3, linha `/classificacao`, e prompt §4 | Saiu a aba de bônus (DD-017). Entraram o selo "empate" (DD-015), a seta contra a etapa concluída anterior (DD-016), o texto "Volta + rápida +2" (DD-029), o "Descarte ativo" no topo (DD-030), os bônus da última etapa (DD-031) e o detalhe na própria lista (DD-032) |
| T2.5, Etapas | `FRONTEND_ANGULAR.md` §3, linha `/etapas` | As etapas do campeonato atual, não sempre 7. "Cancelada" (DD-014) e "Data a definir" |
| T2.6, Regras | `FRONTEND_ANGULAR.md` §3, linha `/regras` | A matriz 30 × 5 lida do JSON virou a tabela calculada, uma coluna por peso (DD-019), e o texto genérico (DD-020) |
| Acessibilidade em cada tela | `FRONTEND_ANGULAR.md` §4 e §6 | Estão no `.claude/rules/design-system.md` e no ADR-0007. O Lighthouse saiu |
| T2.7, o roteiro | `.claude/rules/testes.md` | Entrou a medida do tempo até o celular, pedida pela Fase 1 |
