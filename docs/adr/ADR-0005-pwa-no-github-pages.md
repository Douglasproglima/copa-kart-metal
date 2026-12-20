# ADR-0005: PWA no GitHub Pages, que abre sem internet com a última classificação

- Estado: aceito
- Data: 2026-12-19

## Contexto

No kartódromo o sinal falha. O app mora em `douglasproglima.github.io/copa-kart-metal/`, de graça. O projeto grátis do
Supabase pausa depois de dias sem requisição.

## Decisão

- O PWA segue o `.claude/rules/pwa-github-pages.md`:
  - manifesto com caminhos relativos e o nome sem o ano;
  - `base-href /copa-kart-metal/`, `404.html` e `.nojekyll`;
  - `assetGroups` em `prefetch`, e `dataGroups` do Supabase em `freshness`, com `version`;
  - aviso de versão nova;
  - o `safety-worker.js` documentado.
- Os ícones saem da arte do ícone e do monograma em `docs/plano/apoio/icones/`: 192, 512, maskable 512, apple-touch 180
  e `favicon-32.png`. O `favicon.svg` vai sem metadado. O detalhe está na T0.4 (`docs/plano/fase-0-esqueleto.md`).
- Avisos na tela: sem internet, com o horário da última atualização; versão nova; e como instalar, com o passo a passo
  do Compartilhar no iPhone.
- Um workflow agendado do GitHub Actions faz uma leitura simples com a chave publicável, para o projeto não pausar entre
  as etapas. Ele roda duas vezes por dia, fora da hora cheia (T1.4, DD-046). Duas, porque o GitHub pode atrasar ou
  descartar uma rodada agendada em hora de carga, como aconteceu em 20/12/2026 (#119).
- O workflow do site, que publica a cópia dos dados (ADR-0012), também lê a produção duas vezes por dia, 6 h depois.
  Ele é um segundo keep-alive no próprio GitHub, em outro repositório e em outros horários. O dono escolheu só o
  GitHub, sem um agendador de fora (DD-046).
- Garantia total só no plano pago ("Projects on paid plans aren't paused for inactivity", página de preços do
  Supabase). Nenhuma página do Supabase define o que conta como atividade: se o projeto pausar com as leituras verdes,
  a premissa caiu e o caminho é o plano pago.

## Alternativas descartadas

- **Só reativar no painel quando pausar**: no dia da corrida, o app mostraria a tela de erro até o dono reativar.
- **Domínio próprio**: dispensável em 2027.
- **Plano pago**: o dono preferiu o grátis reforçado em 20/12/2026.

## Consequências

- O Lighthouse não tem mais a categoria PWA. Instalação, sem internet e atualização se provam no aparelho de verdade e
  no Playwright (`.claude/rules/testes.md`).
- O GitHub desliga workflow agendado em repositório público depois de 60 dias sem atividade. O keep-alive precisa de
  vigia (achado A-007).
- O cache do service worker não cobre o projeto pausado. A estratégia `freshness` só usa o cache quando a rede falha ou
  passa do `timeout`, e o projeto pausado responde com um erro HTTP, que chega ao app como veio. Medido no
  `ngsw-worker.js` do `@angular/service-worker` 22.3.4, pelo Planejador e pela DevOps em 20/12/2026. Quem cobre esse
  caso é a cópia dos dados publicada com o site (ADR-0012).
