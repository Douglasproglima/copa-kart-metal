# Plano do Copa Kart Metal

Mantido pelo Planejador. O Desenvolvedor lê e não altera.

## A fonte de verdade

O prompt inicial do dono, guardado em `prompt-inicial.md`, nesta pasta. Em conflito entre um arquivo deste plano e o
prompt, o prompt prevalece. O repositório é público: o prompt não leva nome completo, telefone nem foto de ninguém.

## Como o plano se organiza

- Uma fase por arquivo: `fase-N-<assunto>.md`. Cada fase tem as tarefas, e cada tarefa tem o que fazer, os consumidores que
  ela toca e o critério "Pronto quando", que se confere de fora.
- Uma tarefa é uma PR. Duas tarefas pequenas e da mesma área podem ir juntas, e o plano diz quando.
- A fase só fecha quando o Orquestrador usa o produto publicado e confere cada "Pronto quando".
- Decisão que vale além da tarefa vira ADR em `docs/adr/`.

## Estado das fases

| Fase | Assunto | Estado |
|---|---|---|
| 0 | O esqueleto: monorepo, CI, Supabase local, GitHub Pages publicando uma tela vazia | A planejar, depois do prompt inicial |

## Decisões que esperam o prompt inicial

- As telas e o que cada uma mostra.
- O modelo do banco: pilotos, etapas, resultados e como a classificação se forma (lançada pelo admin ou calculada numa view).
- Tema escuro desde o início ou depois.
- Domínio próprio ou `douglasproglima.github.io/copa-kart-metal/`.
