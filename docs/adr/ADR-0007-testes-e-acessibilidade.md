# ADR-0007: Testes em quatro camadas e acessibilidade WCAG 2.2 AA medida

- Estado: aceito
- Data: 2026-12-19

## Contexto

A regra de pontuação não pode errar, e o app é usado ao sol, em tela pequena, com rede instável.

O rascunho deste ADR, na pasta de planejamento do dono, pedia o Lighthouse com nota 95 ou mais. O Orquestrador tirou o
Lighthouse como critério de bloqueio: a nota varia com a máquina e não diz qual regra falhou. O que bloqueia é o axe e o
contraste medido.

## Decisão

- As camadas do `.claude/rules/testes.md`:
  - Vitest para `packages/shared` e para os componentes;
  - pgTAP para o banco;
  - Playwright com os projetos `android` e `iphone`, contra o build servido em `/copa-kart-metal/`;
  - o roteiro no aparelho de verdade.
- Os testes da apuração (ADR-0003) vêm antes de qualquer tela.
- `@axe-core/playwright` em cada tela, em 390x844. Contraste e violação `critical` bloqueiam.
- O layout é conferido também na largura de 320 px, sem rolagem horizontal.
- As regras de acessibilidade do design system ficam em `.claude/rules/design-system.md`.

## Alternativas descartadas

- **Só revisão visual**: não pega regressão de regra.
- **Lighthouse como critério de bloqueio**: nota instável, que não aponta a regra que falhou.

## Consequências

- Correção de defeito nasce de um teste vermelho.
