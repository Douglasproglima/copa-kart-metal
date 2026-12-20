# Design system: Dark Industrial

Vale para todo `.scss`, template e asset de `apps/web`. Resume o design system v1.1.1 da pasta de planejamento do dono,
já com as decisões de 19/12/2026 (`docs/plano/decisoes-do-dono.md`) e os ADRs 0004, 0006 e 0007. Onde este arquivo e o
documento da pasta divergem, vale este.

## A base

- Um tema só, escuro (ADR-0006). Não existe tema claro nem fundo claro.
- Os tokens moram em `apps/web/src/styles/tokens.css`, importado uma vez no `styles.scss` global. Todo valor de cor,
  fonte, espaço, raio, sombra, duração e camada vem de lá, como `var(--ckm-*)`.
- Fontes no próprio app, pelo `@fontsource`: Oswald 500 e 700 para títulos e números, Roboto Condensed 400 e 700 para o
  corpo. Sem Google Fonts. O peso 500 só existe na Oswald: na Roboto Condensed ele vira um negrito falso.
- Modelo visual da Classificação: `docs/plano/referencias/05-tela-classificacao-proposta.png`. Os nomes e a data ali são
  marcadores, e o peso se escreve com vírgula.

## Os tokens

Os valores moram no `tokens.css`. A tabela diz para que serve cada cor e o contraste medido sobre `--ckm-bg-surface`.
O fundo, os cards, a borda e o texto são os do V1 (#181, DD-076), mais escuros no fundo e mais claros no texto. O
laranja e o âmbar não mudaram. O contraste foi medido pela fórmula do WCAG, na PR e de novo neste doc.

| Token | Valor | Uso | Contraste |
|---|---|---|---|
| `--ckm-bg-canvas` | `#0A0B0D` | Fundo do app, com o quadriculado sutil. É também o `theme_color` e o `background_color` do manifesto e o `theme-color` do `index.html` | |
| `--ckm-bg-surface` | `#20252C` | Cards, cabeçalho, barra inferior | |
| `--ckm-bg-elevated` | `#2E343C` | Topo de tabela, card em destaque | |
| `--ckm-border-steel` | `#4A5058` | Borda decorativa | 1,89:1 |
| `--ckm-border-rivet` | `#525860` | Fundo do selo de peso da etapa cancelada, com texto `--ckm-text-primary` (6,63:1) | 2,15:1 |
| `--ckm-border-input` | `#6B7280` | Borda de controle | 3,19:1 |
| `--ckm-primary` | `#FF5A1F` | Laranja: ação, aba ativa, Final | 4,94:1 |
| `--ckm-primary-hover` e `--ckm-primary-pressed` | `#FF7A45` e `#E04810` | Hover e toque | |
| `--ckm-on-primary` e `--ckm-on-accent` | `#121417` | Texto sobre laranja e sobre âmbar | 5,92:1 e 10,09:1 |
| `--ckm-accent` | `#FFB020` | Âmbar: peso, contagem, 1º lugar, bônus | 8,43:1 |
| `--ckm-text-primary` | `#F4F6F8` | Títulos e dados críticos | 14,23:1 |
| `--ckm-text-secondary` | `#B8BEC6` | Legenda e metadado | 8,23:1 |
| `--ckm-text-muted` | `#8B929B` | Reserva, sem uso hoje (D2): desabilitado | 4,91:1 |
| `--ckm-success` | `#22C55E` | Subiu | 6,76:1 |
| `--ckm-danger` | `#F87171` | Caiu, erro | 5,57:1 |
| `--ckm-danger-strong` | `#EF4444` | Reserva, sem uso hoje (D2): só fundo ou ícone grande | 4,10:1 |
| `--ckm-warning` | igual ao `accent` | Descarte ativo | |
| `--ckm-podium-gold`, `-silver`, `-bronze` | `accent`, `#CBD5E1`, `#CD7F32` | 1º, 2º e 3º | 8,43:1, 10,38:1, 4,90:1 |

| Papel | Fonte e peso | Tamanho | Detalhe |
|---|---|---|---|
| Posição | Oswald 700 | `base` (1rem) | `.ckm-num`, no selo de `--ckm-position-badge-size` (2,125rem) |
| Contagem regressiva | Oswald 700 | `--ckm-font-size-3xl` (2rem) | `.ckm-num`. A auditoria de UX achou o `3xl` bom em 390 px, e é o que o código usa (DD-056) |
| Título de tela | Oswald 700 | `--ckm-font-size-3xl` (2rem) | caixa alta, `--ckm-letter-spacing-heading` (0,04em) |
| Título de seção | Oswald 700 | `xl` a `2xl` | caixa alta |
| Aba e botão | Oswald 500 ou 700 | `sm` a `base` | caixa alta, `--ckm-letter-spacing-label` (0,06em) |
| Corpo | Roboto Condensed 400 | `base` (1rem) | `line-height: 1.5`. Na tela de Regras, no máximo uns 65 caracteres por linha |
| Nome do piloto | Roboto Condensed 700 | `lg` | Quebra a linha, nunca corta |
| Pontos | Oswald 700 | `xl` | `.ckm-num` |
| Legenda | Roboto Condensed 400 | `sm` | nunca para dado crítico |

- Espaço: a escala `--ckm-space-1` a `--ckm-space-8`, de 4 a 32 px. Card com `--ckm-space-4` por dentro, linhas da
  classificação separadas por `--ckm-space-2`.
- Raio: `sm` (4 px) em selos, `md` (8 px) em cards e botões, `full` em pílulas. O `lg` saiu, sem uso (D2).
- Sombra: `--ckm-shadow-steel-card` nos cards, mais funda desde o V1, em duas camadas e com o filete claro em cima. O
  `--ckm-shadow-fire-glow` vem do `.ckm-steel-card--active`, que é só o card da próxima etapa: a Final não brilha
  (DD-052). O 1º lugar e a contagem não brilham: o `--ckm-shadow-amber-glow` saiu, sem uso (D2).
- Movimento: `--ckm-duration-fast` (120 ms) no toque do botão, sempre com `--ckm-ease-out`. O `--ckm-duration-base`
  saiu, sem uso (D2). A abertura (`ckm-splash`) é a única tela com animação longa (DD-054). Desde o V1 (#181, DD-076),
  as telas têm os movimentos curtos da seção "O movimento das telas", com os tokens `--ckm-slide-*`,
  `--ckm-card-enter-*`, `--ckm-row-enter-*`, `--ckm-tab-slide-duration`, `--ckm-tilt-*` e a curva `--ckm-motion-ease`.
  Os efeitos da abertura e do Início também têm token, desde o A-048 (#186):
  - a pista: `--ckm-scenery-road-duration` (1400 ms, dois quadrados);
  - o brasão, na abertura e no Início: `--ckm-crest-float-duration` (4600 ms), `--ckm-crest-fire-delay` (600 ms)
    e `--ckm-crest-fire-fade-duration` (500 ms). Eram `--ckm-splash-*` até o V4 (#189);
  - o pódio: `--ckm-podium-rise-duration` (450 ms), `--ckm-podium-rise-ease`, `--ckm-podium-step-delay` (150 ms) e
    `--ckm-podium-text-delay` (600 ms);
  - os fogos: `--ckm-fireworks-particle-duration` (800 ms), `--ckm-fireworks-fall-duration` (1300 ms) e
    `--ckm-fireworks-ease`.
- Camadas: `--ckm-z-nav` 100 e `--ckm-z-modal` 200. O `--ckm-z-toast` saiu, sem uso (D2).
- Tamanhos fixos, cada um num token (D3 e D4):
  - `--ckm-icon-size` (1,5rem): os ícones do cabeçalho e da barra inferior;
  - `--ckm-illustration-size` (12rem): o brasão da tela sem dados;
  - `--ckm-position-badge-size` (2,125rem): o selo da posição, na classificação e no pódio por etapa;
  - `--ckm-nav-label-min` e `--ckm-nav-label-max` (12 e 16 px): os limites do `clamp` do rótulo da barra inferior. São
    em px de propósito: com a fonte do sistema em 32 px, o teto impede o rótulo de estourar a barra (#78).
- Os valores dos tokens não aparecem soltos no `.scss`. A reserva (`--ckm-text-muted` e `--ckm-danger-strong`) fica no
  `tokens.css` sem comentário, e o uso dela está anotado só aqui.

## As regras que não se quebram

1. Nada de hex, `px` de espaçamento ou `font-family` soltos no `.scss` de componente. O Stylelint barra, e barra também
   `rgb`, `rgba`, `hsl`, `hsla`, cor por nome e `font-size` em px (D5). O `transparent` e o `currentcolor` valem.
   - Desde o A-048 (#186), barra também o tempo solto: `ms`, `s` e `cubic-bezier(` em `animation`, `transition`
     e nas variáveis Sass. A duração e a curva vêm do `tokens.css`, como `var(--ckm-*)`. As palavras `linear`,
     `ease-in` e `ease-in-out` valem.
   - O tempo que vai pelo template, como o `placement` do `ckm-scenery-object`, fica fora do Stylelint, e a
     revisão confere.
2. Texto sobre laranja (`--ckm-primary`) ou âmbar (`--ckm-accent`) é escuro: `var(--ckm-on-primary)` e
   `var(--ckm-on-accent)`. Texto claro sobre laranja dá 2,54:1 e reprova.
3. Posição, pontos, horário e contagem regressiva usam `--ckm-text-primary`, nunca `secondary` nem `muted`. O app é
   usado na pista, ao sol.
4. Nada se informa só pela cor. Subiu é `▲` mais o número, caiu é `▼` mais o número, manteve é `–`. O pódio mostra `1º`,
   `2º` e `3º` além da cor.
5. Alvo de toque de 48 px (`var(--ckm-touch-min)`) em tudo que se toca. É mais que os 44 px de
   `.claude/rules/frontend-angular.md`, por causa do uso na pista.
6. O `:focus-visible` global do `tokens.css` não sai.
7. HTML de verdade: `<button>`, `<a href>`, `<nav>`, `<main>`. Botão só com ícone leva `aria-label`. SVG decorativo leva
   `aria-hidden="true"`.
8. Números com a classe `.ckm-num` (`tabular-nums`). Pontos são sempre inteiros, como saem de `packages/shared`.
9. O `prefers-reduced-motion` do `tokens.css` não se sobrescreve.
10. Conteúdo e barra inferior limitados a `var(--ckm-container-max)` (480 px), centralizados no desktop. Nada de rolagem
    horizontal a partir de 320 px de largura.
11. Um brilho fixo por tela (DD-077). O brilho fixo é o de um elemento que fica na tela enquanto ela está aberta, como
    o card da próxima etapa. Não contam:
    - o que é passageiro: a abertura, com o laranja que pulsa, o fogo nos escapamentos e a luz da pista, e os fogos
      dos Campeões, que somem sozinhos;
    - o cenário: a luz laranja atrás da pista no topo do Início.

Proibido também: laranja como texto pequeno sobre `--ckm-bg-elevated` (4,03:1), `muted` sobre `elevated` (4,00:1), e
`--ckm-border-steel` como borda de controle. Controle usa `--ckm-border-input`.

## Acessibilidade (WCAG 2.2 AA)

Além das regras acima, cada tela cumpre:

- Contraste de 4,5:1 para texto, 3:1 para texto grande e 3:1 para borda de controle, ícone ativo e foco (1.4.3 e
  1.4.11).
- Zoom de 200% sem perder conteúdo (1.4.4) e nada de rolagem horizontal em 320 px (1.4.10). Mede-se de três jeitos:
  - 1280 px de largura com zoom de 200%;
  - a fonte padrão do navegador em 32 px, pelo `Page.setFontSizes` do CDP, que imita o "Tamanho da fonte" do Android;
  - 320 px de largura.
  - O `font-size` forçado no `html` não serve: as media queries em rem não acompanham.
- Altura de barra e de cabeçalho em rem, nunca em px. Com a fonte do sistema maior, a altura em px cortava o wordmark e
  deixava o `scroll-padding` curto.
- Nada corta nem se sobrepõe com o espaçamento de texto aumentado: linha 1,5x, parágrafo 2x, letra 0,12x e palavra
  0,16x (1.4.12).
- Imagem que informa tem `alt`. Ícone decorativo tem `aria-hidden="true"` (1.1.1).
- Tudo funciona pelo teclado, sem armadilha de foco (2.1.1 e 2.1.2).
- O foco nunca fica todo escondido atrás do cabeçalho, da barra inferior ou de um aviso fixo (2.4.11).
- Cada rota troca o `<title>` pela `TitleStrategy` do Angular, e a ordem do foco segue a da tela (2.4.2 e 2.4.3).
- `lang="pt-BR"` no `index.html` (3.1.1).
- Aviso que aparece sozinho, como sem internet e versão nova, é anunciado com `aria-live="polite"` (4.1.3).
- HTML nativo antes de ARIA. O `@angular/cdk/a11y` só para foco preso em modal e anúncio dinâmico complexo.

## Os componentes

Prefixo `ckm-`, standalone, `OnPush`, entradas com `input()`. Componente novo, ou entrada nova que muda o que a tela
mostra, passa pelo Planejador antes.

| Componente | O que é | Como se comporta |
|---|---|---|
| `.ckm-steel-card` | Classe do `tokens.css` para caixa de informação | `--active` só no card da próxima etapa, que tem a contagem (DD-052) |
| `ckm-button` | Botão. `variant`: `primary` ou `ghost`. Uma altura só, a de `var(--ckm-touch-min)` (48 px) | `<button type="button">`. O `primary` é laranja com o texto em `--ckm-on-primary`. O `ghost` não tem fundo, com o texto em `--ckm-primary`. O `secondary`, o `size` e o `lg` saíram sem uso (A-027) |
| `ckm-app-header` | Cabeçalho de `3.5rem` (56 px na fonte padrão) mais a área segura do topo. Em rem, para crescer com a fonte do sistema | À esquerda, o wordmark. À direita, o contexto, como "Após a Etapa 3" |
| `ckm-bottom-nav` | Barra fixa de `4rem` (64 px na fonte padrão) com Início, Classificação, Etapas e Regras | Ícone de 24 px e rótulo sempre visível. Ativo em `--ckm-primary`, com `aria-current="page"`. Área segura da base |
| `ckm-segmented-tabs` | Abas Geral e Por etapa (DD-017) | `role="tablist"`, `role="tab"` e `aria-selected`. Não há aba de bônus. O fundo laranja da aba é um indicador só (`.indicator`, `aria-hidden`) que desliza para a aba escolhida pelo `transform`, em `--ckm-tab-slide-duration` (200 ms). A aba escolhida não tem fundo próprio (V1, #181). Com `prefers-reduced-motion`, o fundo muda na hora |
| `ckm-ranking-row` | Uma linha da classificação: posição, variação, nome do piloto, pontos, bônus e selos | Ver abaixo |
| `ckm-weight-badge` | O peso da etapa | Ver abaixo |
| `ckm-discard-badge` | Selo "Descarte ativo" | Um selo só, no topo da lista Geral, quando o descarte já vale (DD-030). Não se repete na linha. No detalhe do piloto, a etapa descartada aparece riscada |
| `ckm-stage-card` | Uma etapa: o número, a palavra "Etapa" ou "Final", data, local, peso e situação | Ver abaixo |
| `ckm-countdown` | Contagem até a próxima etapa, em dias, horas e minutos | Atualiza a cada 60 s. Sem animação com `prefers-reduced-motion` |
| `ckm-splash` | A abertura do app, com o brasão (DD-054) | Efeito 3D só em CSS, sem biblioteca: o brasão com perspectiva e inclinação, um reflexo de luz como de metal, o brilho laranja pulsando, faíscas e o fade de saída. Desde o V2 (#178, DD-076): o fogo nos quatro escapamentos do brasão (`ckm-crest-fire`, que era o `ckm-splash-fire` até o V4), com faíscas subindo, entra 0,6 s depois do brasão e sai com o fade. O fogo dos olhos da caveira não existe, por decisão do dono. O brasão flutua sobre a pista em perspectiva (`ckm-scenery-floor`), com a sombra no chão (`ckm-crest-shade`) encolhendo quando ele sobe, e o capacete, o pneu, a bandeira e o troféu (`ckm-scenery-object`) flutuam nos cantos. O `perspective` mora no `.splash__scene`, com `overflow: hidden`: sem ele, as chamas laterais passavam da borda em 320 px. O movimento é só por `transform` e `opacity`, e o ciclo mais curto, o do miolo da chama, é de 1,04 s. A abertura é passageira e não conta na regra 11 (DD-077). O brasão é o destaque da tela: 75% da largura, e no desktop o limite é a altura, até 60% dela, sem o teto de 22rem (DD-060). Fica 4 s a cada vez que o app abre (DD-057), ou até o primeiro dado chegar, se demorar mais, e sai com um fade de 0,4 s. Nada pisca mais de 3 vezes por segundo (WCAG 2.3.1). Com `prefers-reduced-motion`, o brasão aparece parado e sem a espera mínima, com as chamas, os objetos e a pista desenhados e parados |
| `ckm-skeleton` | Bloco de carregando | Sem brilho com `prefers-reduced-motion` |
| `ckm-empty-state` | Tela sem dados | O brasão, um título e um texto (DD-021). Sem botão: nenhuma tela tinha uma ação para oferecer, e a entrada saiu (A-027) |
| `ckm-offline-banner` | Sem internet, ou os dados da cópia | Sem internet: "Sem internet. Mostrando os dados de [quando]". Com o Supabase fora do ar e a cópia lida, no mesmo lugar e pela entrada `copyOf`: "Mostrando os dados de 19/12 às 09:00. Os mais novos aparecem assim que o sistema voltar.", com a hora da cópia no fuso de São Paulo (ADR-0012, DD-066). A data com a hora dos dois avisos sai do `formatDateTime` de `packages/shared/src/format/` (DD-074) |
| `ckm-error-state` | Erro, com o botão "Tentar de novo" | Só quando o Supabase e a cópia falham. A entrada `reason` é obrigatória e é o `LoadError` de `packages/shared/`, o mesmo tipo da store, com os quatro motivos (A-018, A-036, DD-070, DD-073). `network`: "Sem internet." e "Confira a conexão e toque em Tentar de novo.". `server`: "O sistema do campeonato não respondeu." e "Tente de novo em alguns minutos.". `paused`: "Os dados do campeonato estão fora do ar agora." e "Tente de novo mais tarde.". `invalid-data`, quando o banco ou a cópia trazem um dado que o app não entende: "Os dados do campeonato têm um erro." e "Avise o organizador da Copa para corrigir." |
| `ckm-update-banner` | Versão nova pronta | "Nova versão disponível" e o botão "Atualizar" |
| `ckm-install-prompt` | Como instalar | No Android, o aviso do navegador. No Safari do iPhone, o passo a passo do Compartilhar |
| `ckm-scenery-floor` | A pista quadriculada em perspectiva, em `ui/scenery/` (V2, #178) | Sem entrada. As cores vêm de `--ckm-bg-canvas` e `--ckm-bg-elevated`. A pista anda um quadrado a cada 0,7 s, só com `prefers-reduced-motion: no-preference`. A animação lê o `--ckm-scenery-play-state` (`running` se ninguém define), para quem a usa poder pausar. Usada na abertura e na faixa do topo do Início (V3, #180) |
| `ckm-scenery-object` | Um objeto com volume que flutua, em `ui/scenery/` (V2, #178) | Entradas `kind` (`tire`, `helmet`, `flag` ou `trophy`) e `placement`, com a posição, o tamanho, o tempo e a inclinação. O desenho é SVG decorativo, com `aria-hidden`, e as cores ficam no próprio desenho. Cada instância tem ids de degradê próprios, para dois objetos iguais na página não se pisarem. Cada objeto sobe e desce em 7,6 a 10 s, ida e volta, com a sombra no chão. O objeto e a sombra leem o `--ckm-scenery-play-state`, como a pista. Com `prefers-reduced-motion`, fica parado no lugar, com a sombra |
| `ckm-crest-fire` | O fogo nos quatro escapamentos do brasão, em `ui/scenery/` (V4, #189). Era o `ckm-splash-fire` da abertura | Sem entrada. Vai dentro da caixa do brasão, por cima da imagem. Desenho de degradê com `mix-blend-mode: screen`, sem `box-shadow`, `drop-shadow` nem `filter`. Cada instância tem ids de degradê próprios, porque a abertura e o Início podem estar na página juntos. Entra em `--ckm-crest-fire-fade-duration`, depois de `--ckm-crest-fire-delay`. O ciclo mais curto é o do miolo da chama, de 1,04 s. Lê o `--ckm-scenery-play-state`. Com `prefers-reduced-motion`, fica desenhado e parado. Usado na abertura e na faixa do Início |
| `ckm-crest-shade` | A sombra do brasão no chão, em `ui/scenery/` (V4, #189). Era o `ckm-splash-crest-shade` | Sem entrada, com `aria-hidden`. Encolhe quando o brasão sobe, no tempo de `--ckm-crest-float-duration`, e lê o `--ckm-scenery-play-state`. Usada na abertura e na faixa do Início |

### O movimento das telas

Entrou com o V1 (#181, DD-076). A lógica mora no casco, em `apps/web/src/app/layout/shell/` (`screen-slide.ts` e
`card-motion.ts`), e o CSS no `styles.scss`. Nenhum componente `ckm-*` ganhou entrada.

- A troca de tela (E3): a tela sai para um lado em `--ckm-slide-leave-duration` (180 ms) e a nova entra do outro em
  `--ckm-slide-enter-duration` (220 ms), andando `--ckm-slide-distance` (24 px). É a View Transition do Angular
  (`withViewTransitions`), sem a da primeira tela. A direção sai do `slideDirection`, pela ordem da barra de baixo:
  Início, Classificação, Etapas e Regras. Indo para uma aba à direita, a tela nova entra pela direita e a velha sai
  pela esquerda. Voltando, o contrário.
  - Só o cabeçalho e a barra de baixo têm `view-transition-name`, para ficarem parados. O `main` não tem: com ele, o
    toque no link "Ver a classificação" do Início ficava preso no Playwright.
  - O foco e o `<title>` de cada rota continuam como antes.
- Os cards da tela nova (E3) entram um depois do outro, com profundidade: `--ckm-card-enter-step` (70 ms) entre um e
  outro, no máximo 8 passos, cada um em `--ckm-card-enter-duration` (380 ms). Quem numera é o `attachCardEntrance`,
  que pega também o card que chega depois, com os dados. Os cards só entram depois que a abertura some.
- As linhas da Classificação (E4), na Geral e na aba Por etapa, entram de cima para baixo: `--ckm-row-enter-step`
  (45 ms) entre uma e outra, no máximo 12 passos, cada uma em `--ckm-row-enter-duration` (280 ms).
- Tocar e segurar um card (E4) o inclina até 6 graus para o lado do dedo, em `--ckm-tilt-press-duration` (90 ms), e
  ele volta ao soltar, em `--ckm-tilt-release-duration` (160 ms). É o `attachCardTilt`, por delegação no casco: vale
  para todo `.ckm-steel-card`, sem código no card.
- Tudo mexe só em `transform` e `opacity`, e nada repete. O ciclo mais curto é o da inclinação, de 90 ms, e nada
  pisca mais de 3 vezes por segundo (WCAG 2.3.1).
- Com `prefers-reduced-motion`, o app não cria a troca de tela, não numera os cards e não inclina. O fundo da aba muda
  na hora.
- A limitação: a troca de tela deslizando só liga em motor Chromium (`'userAgentData' in navigator`). O WebKit do
  Playwright fechava a página ("Target crashed") no `document.startViewTransition`, mesmo com o CSS mais simples. No
  iPhone entram a inclinação, os cards, as linhas e o fundo da aba, sem a troca. O Safari de um iPhone de verdade se
  confere na beta. Se ele não tiver o defeito, o filtro sai.

### `ckm-ranking-row`

- `variant`: `standings`, o padrão, ou `stage`.
  - `standings`, na Geral: a linha é um `<button>` com `aria-expanded`, mostra a variação e tem o fundo plano,
    `--ckm-bg-surface`;
  - `stage`, na aba Por etapa: a linha simples, sem botão e sem variação, com o `.ckm-steel-card`. Quem a usa é o
    `ckm-stage-ranking-tab`, o componente da aba em `features/classificacao/` (A-017, A-023).
- `position`: número a partir de 1, ou `null`. Com `null`, o selo fica vazio: é o piloto que faltou ou não terminou a
  etapa. Pilotos empatados sem sorteio têm a mesma posição e o selo "empate" (`tied`, DD-015).
- `change`: a variação contra a classificação depois da etapa concluída anterior (DD-016). Só na `standings`. Com
  `null`, sem etapa anterior, não há seta. O `aria-label` diz "Subiu 2 posições", "Caiu 1 posição" ou "Manteve a
  posição".
- `note`: "Faltou" ou "Não terminou", o texto do `describeStageResult` de `packages/shared/src/format/`, ao lado do
  nome. É o mesmo texto da Geral e da aba Por etapa (A-017).
- `name`: o nome do piloto, como sai do `driverName` de `packages/shared/src/format/` (DD-067). "Apelido (Nome)",
  ou só o apelido, ou só o primeiro nome. Nunca o sobrenome. Nome longo quebra a linha, sem cortar.
- `points`: inteiro, com o sufixo "pts".
- `bonuses`: "Pole +2" e "Volta mais rápida +2", em `--ckm-accent` (DD-029, com o texto do U12, DD-065). Na Geral,
  são os da última etapa concluída (DD-031).
- Selo: "empate". O "Descarte ativo" não vai na linha (DD-030).
- Na `standings`, tocar na linha abre, na própria lista, os pontos do piloto em cada etapa, com a descartada riscada
  (DD-032). A tela diz se está aberta pela entrada `expanded` e ouve o toque pela saída `toggled`.
- Selo da posição de 34 x 34 px (`--ckm-position-badge-size`): ouro, prata e bronze no pódio, com o texto em
  `--ckm-on-podium`. Os demais, transparentes com borda `steel`.
- Sem destaque de "usuário logado": o app não tem login.

### O nome do piloto

Toda tela mostra o piloto do mesmo jeito, pela função `driverName` de `packages/shared/src/format/` (DD-067). A camada
`data/` a chama uma vez, ao converter a linha, e as telas recebem o texto pronto.

| Apelido | Primeiro nome | Na tela |
|---|---|---|
| Trovão | Carlos | Trovão (Carlos) |
| Trovão | | Trovão |
| | Carlos | Carlos |

Vale para a classificação, os dois pódios, o detalhe do piloto, o vencedor da etapa e a lista dos confirmados. A
ordem alfabética é a do texto da tela.

### A faixa do topo do Início

Entrou com o V3 (#180, E6b, DD-076) e mudou no V4 (#189, DD-078). É o componente `ckm-inicio-hero`, de
`features/inicio/`, e não da `ui/`: só o Início o usa.

- Uma faixa de 14,375rem (230 px na fonte padrão) no topo, que vai de borda a borda do conteúdo, com `overflow:
  hidden`. O fundo é `--ckm-bg-canvas` com a luz laranja atrás da pista, que é cenário e não conta na regra 11
  (DD-077).
- Dentro dela, a pista (`ckm-scenery-floor`) e, sobre ela, o brasão da caveira da abertura, com o fogo dos quatro
  escapamentos (`ckm-crest-fire`) e a sombra no chão (`ckm-crest-shade`). Sem o capacete, o troféu e a bandeira, que
  saíram no V4 (DD-078). O brasão usa o mesmo arquivo e as mesmas medidas da abertura, do
  `ui/scenery/crest.ts`, e vem do cache.
- A faixa é uma grade de duas linhas: em cima, a área do brasão, que ocupa a altura que sobra; embaixo, o `h1`. O
  título nunca fica por baixo do brasão, nem com a fonte do sistema em 32 px. Quanto maior o título, menor o
  brasão.
- O `h1` com o nome do campeonato fica dentro da faixa, embaixo, em Oswald 700 `2xl`, com uma sombra de texto na
  cor do fundo para ler sobre a pista. A frase de apresentação desce para baixo da faixa.
- Tudo dentro da faixa é decorativo, com `aria-hidden`. Só o `h1` é lido.
- É o único movimento sem fim fora da abertura (DD-076). O ciclo da pista é de 1,4 s, dois quadrados. O brasão
  sobe e desce em 9,2 s, ida e volta (`--ckm-crest-float-duration`). O ciclo mais curto do fogo é o do miolo da
  chama, de 1,04 s. Nada passa de 3 vezes por segundo.
- O fogo só acende quando a abertura acaba (`SplashTimer.minimumElapsed`), como os degraus do pódio. Sem isso, ele
  acenderia atrás da abertura.
- A faixa para quando o app sai da tela: no `visibilitychange`, ela põe o `--ckm-scenery-play-state` em `paused`,
  e a pista, o brasão, a sombra e o fogo param onde estão. Com `prefers-reduced-motion`, ficam desenhados e
  parados.

### O card do pódio, no Início

É do Início, e não da `ui/`. Entrou com o U2 (#122). Desde o V3 (#180), é o componente `ckm-podium-card`, em
`features/inicio/`, que recebe o pódio pronto (`PodiumView`). Saiu do `inicio.scss` porque ele passava do limite de
4 kB por componente. As classes e o HTML não mudaram.

- Um `.ckm-steel-card` sem `--active` e sem brilho: o brilho da tela é o card da próxima etapa (regra 11).
- No topo do card, uma linha de `--ckm-space-1` em degradê, do `--ckm-primary` ao `--ckm-accent`, sem brilho (V3).
- Só aparece depois da primeira etapa concluída.
- O título "Pódio até agora", em Oswald 700 `xl`. Abaixo, "Depois da <título da última etapa concluída>", em
  `--ckm-text-secondary` e `sm`.
- No fim do campeonato, o título vira "Campeões do campeonato", sem o subtítulo, com ou sem Final (DD-073). O fim é
  quando nenhuma etapa está `upcoming` e pelo menos uma está `finished`, pelo `isChampionshipOver` de
  `packages/shared/src/stages/`. A mesma função troca o card da próxima etapa por "O campeonato terminou".
- Um degrau por posição, e não por piloto (DD-073). Os degraus saem do `podiumSteps` de `packages/shared/src/stages/`:
  - entram todos os pilotos com posição de 1 a 3, sem corte. Os empatados ficam no mesmo degrau, em ordem
    alfabética do texto da tela;
  - a coluna sai da posição: o 1º no meio, o 2º à esquerda e o 3º à direita. A posição que o empate pula deixa a
    coluna vazia, e o 1º fica sempre no meio;
  - não há limite de nomes. O card cresce para baixo, nunca para o lado.
- Em cada degrau, de cima para baixo:
  - os nomes numa lista (`<ul>`), para o leitor de tela dizer quantos empataram. Cada nome em Oswald 700 `base`,
    que quebra a linha e nunca corta. No degrau com empate, cada nome fica numa etiqueta com fundo
    `--ckm-bg-elevated` e raio `sm`, para dois nomes não se lerem como um só (DD-075, A-046);
  - os pontos em Oswald 700 `xl`, `--ckm-text-primary` e `.ckm-num`, com o "pts" em Roboto Condensed 400 `sm` e
    `--ckm-text-secondary`. Aparecem uma vez, porque quem empatou tem os mesmos pontos;
  - o selo "empate", só no degrau com dois nomes ou mais: pílula com borda `--ckm-border-input`, texto
    `--ckm-text-primary` em `sm`;
  - a base com "1º", "2º" ou "3º", em ouro, prata ou bronze, com o texto em `--ckm-on-podium`. A altura diz a posição
    (5rem, 3,75rem e 2,75rem), e o número diz também, além da cor (regra 4).
- Quando o card tem até 18rem por dentro (`@container`, sem JavaScript), os degraus viram uma lista do 1º ao 3º
  (DD-075):
  - cada degrau tem a faixa da posição em cima, na altura de `--ckm-position-badge-size`, e o nome na largura toda;
  - a ordem do HTML já é a da leitura, e a coluna do meio do pódio é só visual;
  - vira lista em 320 px com a fonte padrão e com a fonte do sistema grande. Em 360 e 390 px, fica em degraus;
  - o limite de 18rem saiu da medida do U13 (#171): com 14rem, em 320 px, o ")" de "(Wellington)" descia sozinho
    para a linha de baixo (A-047).
- Os degraus sobem (V3, E2b), uma vez só: as bases do 3º, do 2º e do 1º crescem de baixo para cima, com 0, 150 e
  300 ms de atraso, cada uma em 450 ms (`--ckm-podium-step-delay` e `--ckm-podium-rise-duration`). Os nomes e os
  pontos aparecem 600 ms depois (`--ckm-podium-text-delay`). Vale também para a lista do card estreito.
  - Os degraus esperam o card terminar de entrar: o atraso parte do número que o `attachCardEntrance` deu ao card
    (`data-enter`), como os cards do E3.
  - Eles também esperam a abertura acabar, pelo `SplashTimer.minimumElapsed`. Sem isso, na abertura a frio, os
    degraus subiam atrás da abertura e ninguém via.
- Os fogos dos Campeões (V3, E2a, `ckm-fireworks`), só com o título "Campeões do campeonato" e depois da abertura:
  - três explosões sobre o pódio, uma a cada 0,6 s, a primeira 0,5 s depois de o card aparecer;
  - cada explosão tem 18 partículas, nas cores do ouro, da prata, do laranja e do `--ckm-text-primary`. Cada
    partícula acende e apaga uma vez, em 0,8 s, e tudo some em 2,5 s;
  - são decorativos, com `aria-hidden`, e passageiros: não contam na regra 11 (DD-077);
  - com `prefers-reduced-motion`, não aparecem.
- Com `prefers-reduced-motion`, os degraus, os nomes e os pontos aparecem prontos, sem subir.

### `ckm-weight-badge`

- Texto "Peso 1,2x", com o número no formato pt-BR (DD-018).
- Fundo `--ckm-accent` e texto `--ckm-on-accent`.
- Na Final, fundo `--ckm-primary` e texto `--ckm-on-primary`, sem brilho (DD-052). O selo laranja é o destaque da
  Final. Ela vem de `is_final` da etapa, nunca de um peso fixo.
- Na etapa cancelada, fundo `--ckm-border-rivet` e texto `--ckm-text-primary`, com 5,85:1. Vale também para a Final
  cancelada: o selo fica cinza, e não laranja. O cinza diz que o peso não contou, e o selo "Cancelada" do card diz em
  palavras.

### `ckm-stage-card`

- A situação vem do banco: `upcoming`, `finished` ou `cancelled`. A tela deriva duas coisas: a próxima etapa, que é a
  primeira `upcoming` com data, e se a etapa é a Final.
- Só a próxima etapa usa `.ckm-steel-card--active`, e é o único brilho da tela (regra 11). A Final se destaca pelo
  `ckm-weight-badge` laranja, sem `--active` e sem brilho (DD-052).
- A etapa concluída mostra o vencedor. A cancelada mostra o selo "Cancelada" e não mostra vencedor (DD-014).
- Etapa sem data mostra "Data a definir".
- O número grande vem do `stage_number`. Ao lado dele, só a palavra "Etapa", ou "Final" quando a etapa tem
  `is_final` (DD-064). O `title` do banco não aparece no card. O título tem o nome acessível "Etapa 3" e, na Final,
  "Final, etapa 7".
- Quando o card tem até 17rem de largura (`@container`), o selo do peso desce para baixo da palavra, alinhado à
  esquerda, e a data, o local e a situação ocupam a largura toda. Assim nada se sobrepõe com 195 px de tela, que é o
  zoom de 200% sobre 390 px (#117).
- A lista dos pilotos confirmados aparece só no card da próxima etapa (DD-061). Sem confirmado, o card não tem a
  lista.
  - Um `<button>` de 48 px (`var(--ckm-touch-min)`) com `aria-expanded` e `aria-controls` abre e fecha a lista. Ela
    começa fechada, por decisão do dono depois do protótipo.
  - No botão, o número de confirmados fica em `--ckm-accent`.
  - Os nomes dos pilotos ficam em duas colunas.
  - Abaixo da lista, "Lista sujeita a alteração. Atualizada em 16/01 às 18:00.", em `--ckm-text-secondary` e no
    tamanho `sm`. A data com a hora sai do `formatDateTime`, como em todas as telas (DD-074).

## Marca e ícones

| Peça | Onde | Origem |
|---|---|---|
| Wordmark | Cabeçalho | HTML e CSS: quadrado quadriculado de 24 px com borda de 2 px em `--ckm-primary`, e "COPA KART **METAL**" em Oswald 700, caixa alta, com "METAL" em `--ckm-primary` |
| Brasão | Tela de abertura e tela sem dados, nunca abaixo de 160 px. Na abertura, bem maior (DD-060) | `docs/plano/apoio/marca/logo-oficial.png`, convertido para WebP, com o peso medido |
| Ícone do app e favicons | Manifesto, `index.html` | T0.4 (`docs/plano/fase-0-esqueleto.md`). O ícone `any` do manifesto é o brasão sem fundo, transparente, porque é o que o Android mostra na tela de abertura do sistema. O `maskable` e o `apple-touch-icon` continuam o desenho da T0.4 (DD-054) |
| Ícones de interface | Barra inferior, botões, listas | `docs/plano/apoio/icones/ui/`: SVG de traço, 24 x 24, `stroke="currentColor"`. O `helmet.svg` e o `flag.svg` ficam fracos em 24 px: redesenhar ou trocar pelo equivalente do Lucide (ISC) |

O pack de ilustrações não entra no app (DD-021).

## Checklist de cada tela

- [ ] Nenhum hex, `px` de espaçamento ou fonte solta no `.scss`.
- [ ] Texto sobre laranja e âmbar com `--ckm-on-primary` e `--ckm-on-accent`.
- [ ] Posição, pontos e horários em `--ckm-text-primary`, com `.ckm-num`.
- [ ] Variação com seta e número.
- [ ] Alvos de toque de 48 px. Foco visível com Tab.
- [ ] Barra inferior com a aba ativa em `aria-current` e a área segura do iPhone.
- [ ] Sem rolagem horizontal em 320 px. Centralizada em 480 px no desktop.
- [ ] Os três estados: carregando, com os dados (do Supabase, da cópia ou do cache sem internet), e erro, quando o
  Supabase e a cópia falham.
- [ ] Um brilho fixo na tela, no máximo (regra 11).
- [ ] O axe em 390x844 sem violação `critical` nem de contraste (ADR-0007).
- [ ] Pontos inteiros, iguais aos de `packages/shared`.

## De onde veio cada parte

A origem é o `DESIGN_SYSTEM.md` v1.1.1 da pasta de planejamento do dono. O que mudou em relação a ele está na coluna da
direita.

| Seção aqui | Origem | O que mudou |
|---|---|---|
| A base | §0, §1 e §3 | Fontes só pelo `@fontsource`, sem o link do Google Fonts (DD-022). O `championship-rules.json` saiu (ADR-0003) |
| Os tokens | §3, §4 e §5 | O fundo, os cards, a borda, o texto e a sombra do V1 (DD-076). Os tokens de movimento das telas são novos |
| As regras que não se quebram | §2 e o "Proibido" do §3 | Largura mínima de 320 px, e não 360 (ADR-0007) |
| `.ckm-steel-card`, `ckm-button` | §6.1 e §6.2 | O botão ficou só com `primary` e `ghost`, numa altura só (A-027) |
| `ckm-ranking-row` | §6.3 | Posição sem teto de 30. Selo "empate" (DD-015). Variação contra a etapa concluída anterior (DD-016). Saiu o `highlight` de usuário logado. A entrada `pilotName` virou `nickname`, e depois `name`, com o apelido e o primeiro nome (DD-067). O `delta` virou `change`. Entraram o `variant`, para a aba Por etapa usar a mesma linha, e o `note`, com "Faltou" e "Não terminou" (A-017) |
| `ckm-weight-badge` | §6.4 | Vírgula no peso (DD-018). Final por `is_final`, não por peso 2,0 (ADR-0001). A Final sem brilho (DD-052) |
| `ckm-discard-badge` | §6.5 | A Final, e não a "Etapa 7", nunca é descartada (ADR-0008). Um selo só, no topo da Geral, e não na linha (DD-030) |
| `ckm-stage-card` | §6.6 | Situação do banco (`upcoming`, `finished`, `cancelled`), "Cancelada" (DD-014), "Data a definir" (ADR-0001). Só a próxima etapa com `--active` (DD-052). O número e, ao lado, "Etapa" ou "Final", sem o título repetido (DD-064) |
| `ckm-countdown` | §6.7 | Número em `3xl` e não em `display` (DD-056) |
| `ckm-segmented-tabs` | §6.8 | Saiu a aba Bônus (DD-017) |
| `ckm-bottom-nav` | §6.9 | "Ranking dos 30" virou só a classificação |
| `ckm-app-header` | §6.10 | Nada |
| `ckm-skeleton`, `ckm-empty-state` | §6.11 | O estado vazio usa o brasão, não o pack de ilustrações (DD-021), e não tem botão (A-027). O `ckm-toast` não foi feito, e o `--ckm-z-toast` saiu (D2) |
| Os três banners | §6.12 | Textos sem travessão nem gíria |
| Marca e ícones | §7.1 a §7.4 | Brasão também na tela de abertura e na tela sem dados (DD-021). Manifesto com caminhos relativos e nome sem o ano (T0.4). Pack de ilustrações fora |
| Checklist de cada tela | §9 | Saiu o Lighthouse, entrou o axe (ADR-0007). 320 px |
| Acessibilidade (WCAG 2.2 AA) | `FRONTEND_ANGULAR.md` §6 | Saíram o arrastar (2.5.7), a ajuda consistente (3.2.6), o erro de formulário (3.3.1 a 3.3.3) e a autenticação (3.3.7 e 3.3.8): o app não tem arrastar, formulário nem login. O toque de 48 px já está nas regras. O Lighthouse saiu (ADR-0007) |
| Nenhuma | §8, regras de negócio na tela | Estão no ADR-0008 e no `docs/plano/regulamento.md` |
| Nenhuma | §10, histórico | Fica na pasta do dono |
