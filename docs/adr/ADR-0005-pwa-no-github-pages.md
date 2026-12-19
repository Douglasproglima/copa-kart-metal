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
  as etapas. O intervalo é de no máximo metade do prazo de pausa do plano grátis (T1.4).

## Alternativas descartadas

- **Só reativar no painel quando pausar**: no dia da corrida, o app abriria com dado velho até o dono reativar.
- **Domínio próprio**: dispensável em 2027.

## Consequências

- O Lighthouse não tem mais a categoria PWA. Instalação, sem internet e atualização se provam no aparelho de verdade e
  no Playwright (`.claude/rules/testes.md`).
- O GitHub desliga workflow agendado em repositório público depois de 60 dias sem atividade. O keep-alive precisa de
  vigia (achado A-007).
