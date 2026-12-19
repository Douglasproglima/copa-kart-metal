# Angular 22: o app

## Como o código é escrito

- Componentes standalone, sem `NgModule`. Detecção de mudança zoneless e `ChangeDetectionStrategy.OnPush` em todo
  componente.
- Estado em Signals: `signal`, `computed`, `input()`, `output()` e `model()`. RxJS só onde o fluxo é de fato um stream.
- Controle de fluxo novo no template: `@if`, `@for` com `track`, `@switch`, `@defer`. Nada de `*ngIf` e `*ngFor`.
- Injeção com `inject()`, não pelo construtor.
- Rotas com `loadComponent`. Cada tela entra sob demanda.
- TypeScript em `strict`, sem `any`. Os tipos das tabelas vêm de `packages/shared/src/database.types.ts`, gerado, nunca
  escrito à mão.

## Acesso aos dados

- Um serviço por recurso (pilotos, etapas, resultados, classificação). Componente nunca chama o Supabase direto.
- O serviço é o único lugar que conhece a URL e o formato da resposta. Mudou o formato no banco, muda um serviço só.
- A regra que dá para escrever sem I/O (ordenar a classificação, calcular a diferença para o líder, formatar o tempo de
  volta) mora em `packages/shared`, como função pura, com teste no Vitest.
- Toda tela trata os três estados que o celular vê de verdade: carregando, sem internet com o dado em cache, e erro. O
  projeto grátis do Supabase pausa depois de dias sem uso, e a tela de erro precisa dizer isso de um jeito que o piloto
  entenda.

## Celular primeiro

- A tela de referência é 390x844. Depois, 1280x800. Nada rola na horizontal a partir de 320 px de largura.
- Empilhar na vertical vence rolar na horizontal. Uma tabela de classificação larga vira cartão ou mostra só as colunas
  que importam, com o detalhe numa tela própria.
- Área de toque de 48x48 px em tudo que se toca (`var(--ckm-touch-min)`, ADR-0006). É mais que os 44 px da diretriz da
  Apple, por causa do uso na pista, e nunca menos que os 24x24 px do WCAG 2.2 (critério 2.5.8).
- Respeitar a área segura do iPhone: `viewport-fit=cover` e `env(safe-area-inset-*)` no topo e na base.
- Campo de texto com fonte de 16 px ou mais. Abaixo disso, o Safari do iPhone dá zoom na tela ao focar.

## Acessibilidade e visual

- Contraste de texto de 4,5:1 ou mais. O app tem um tema só, escuro (ADR-0006).
- Cores, fontes, componentes `ckm-*` e marca seguem o `.claude/rules/design-system.md`.
- Texto nunca abaixo de 12 px.
- `prefers-reduced-motion` desliga animação que não é essencial.
- O que bloqueia a tarefa é só o que se mede: contraste e tamanho de texto. Achado de gosto (paleta, fonte, hierarquia)
  aparece na PR como aviso, e quem decide é o dono.
- Cor, tipografia e espaçamento vêm de tokens num lugar só. Valor solto no componente para calar um aviso não vale:
  alinhar o código ao token.

## Texto e formato

- Texto da tela em português do Brasil, com o tom de quem fala com os amigos da pista.
- Datas, números e tempos com o locale `pt-BR` e o fuso `America/Sao_Paulo`.

## Qualidade

- ESLint (`angular-eslint`) e Prettier, com zero aviso.
- Orçamento de tamanho no `angular.json`. O build falha se o pacote inicial passar do limite.
- Sem comentário no código: nome bom no lugar dele (regra de ouro do `~/.claude/CLAUDE.md`).
