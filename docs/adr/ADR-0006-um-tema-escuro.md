# ADR-0006: Um tema só, escuro, com o design system Dark Industrial

- Estado: aceito
- Data: 2026-12-19

## Contexto

O plano perguntava se o app teria tema escuro desde o início. A identidade (kart e heavy metal) foi desenhada escura, e
o contraste foi medido e corrigido para esse tema.

## Decisão

- Só o tema escuro. Nada de tema claro em 2027.
- Os tokens estão em `apps/web/src/styles/tokens.css`, a partir de `docs/plano/apoio/tokens.css`. As regras do design
  system ficam em `.claude/rules/design-system.md`.
- Alvo de toque de 48 px (`--ckm-touch-min`), acima dos 44 px da regra geral, por causa do uso na pista.
- Texto escuro sobre laranja e âmbar. Posição, pontos e horários sempre na cor de texto principal. Variação de posição
  sempre com seta e número.

## Alternativas descartadas

- **Tema claro para ler ao sol**: o contraste do tema escuro já foi ajustado para isso, e dois temas dobram o trabalho
  de medir contraste.

## Consequências

- Onde `.claude/rules/frontend-angular.md` fala em "dois temas", vale um só.
