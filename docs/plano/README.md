# Plano do Copa Kart Metal

Mantido pelo Planejador. O Desenvolvedor lê e não altera.

## A fonte de verdade

O prompt inicial do dono, guardado em `prompt-inicial.md`, nesta pasta. Em conflito entre um arquivo deste plano e o
prompt, o prompt prevalece. As decisões que o dono tomou depois do prompt ficam em `decisoes-do-dono.md`, com data,
e nos pontos tratados ali esse arquivo vale acima do prompt. O repositório é público: o prompt não leva nome
completo, telefone nem foto de ninguém.

## Como o plano se organiza

- Uma fase por arquivo: `fase-N-<assunto>.md`. Cada fase tem as tarefas, e cada tarefa tem o que fazer, os consumidores que
  ela toca e o critério "Pronto quando", que se confere de fora.
- Uma tarefa é uma PR. Duas tarefas pequenas e da mesma área podem ir juntas, e o plano diz quando.
- A fase só fecha quando o Orquestrador usa o produto publicado e confere cada "Pronto quando".
- Decisão que vale além da tarefa vira ADR em `docs/adr/`.

## Estado das fases

O prazo do dono: as quatro telas no ar antes de 10/01/2027. A Etapa 1 é em 16/01/2027, às 18:00.

| Fase | Assunto | Meta | Estado |
|---|---|---|---|
| 0 | [O esqueleto publicado](fase-0-esqueleto.md): monorepo, CI, Supabase local, tela vazia no GitHub Pages, release `v0.1.0` | 23/12/2026 | Feita, com a `v0.1.0` (#38) |
| 1 | [O banco, a apuração e a produção](fase-1-banco-e-apuracao.md): campeonatos, apuração em `packages/shared`, banco de produção e keep-alive | 30/12/2026 | Feita, com a `v0.2.0` (#51) |
| 2 | [As quatro telas e a v1.0.0](fase-2-telas.md): os dados no app, o casco, as quatro telas, o PWA nos aparelhos e a release `v1.0.0` | 08/01/2027 | Publicada na `v1.0.0` (#109). Falta a T2.8, o README da fase |
| 3 | [A primeira etapa de verdade](fase-3-primeira-etapa.md): o cadastro, o ensaio, a divulgação, o dia da corrida, a conferência e o plano B | 16/01/2027 | Em andamento: a T3.1 e a T3.2 estão feitas, e a próxima é a T3.3 |
| 4 | Integração com o Kartódromo de Betim, começando por um estudo (DD-034) | depois da v1.0 | A estudar |
| v1.1.0 | [Os ajustes da auditoria de UX](v1.1.0-ajustes.md): o pódio no Início, a Classificação, o descarte explicado, o card da etapa, os tokens e os textos simples | | Publicada (#158) |
| v1.2.0 | [Os efeitos visuais e o resto da segunda auditoria](v1.2.0.md): os efeitos votados pelo dono no protótipo, e os achados A-028 a A-048 | | Publicada (#191) |

## Arquivos de apoio

`apoio/` guarda as cópias dos arquivos da pasta de planejamento do dono que o Desenvolvedor leva ao destino final, para
ninguém depender do Drive. Cada cópia sai daqui depois que chega ao destino. O `apoio/README.md` diz o que vale quando
uma cópia diverge do plano.
