# Decisões de arquitetura (ADR)

Uma decisão estrutural que vale para o projeto todo vira um arquivo aqui: `ADR-NNNN-<assunto>.md`, numerado em sequência.
Quem escreve é o Planejador. Um ADR aceito não se edita para mudar a decisão: um ADR novo o substitui e diz qual.

## Modelo

```markdown
# ADR-NNNN: <a decisão, numa frase>

- Estado: proposto | aceito | substituído pelo ADR-NNNN
- Data: AAAA-MM-DD

## Contexto

O problema e o que o força. Números medidos, quando houver.

## Decisão

O que se decidiu, em frases diretas.

## Alternativas descartadas

Cada uma com o motivo de ter ficado de fora.

## Consequências

O que fica mais fácil, o que fica mais difícil e o que precisa ser vigiado.
```

## Índice

| ADR | Decisão | Estado |
|---|---|---|
| [ADR-0001](ADR-0001-banco-com-campeonatos.md) | O banco guarda os campeonatos e o resultado bruto de cada etapa, no Supabase grátis | aceito |
| [ADR-0003](ADR-0003-apuracao-em-packages-shared.md) | A apuração é calculada uma vez só, em `packages/shared`, com a conta em inteiros | aceito |
| [ADR-0008](ADR-0008-regulamento.md) | O regulamento: pontos, bônus, descarte e desempate, para qualquer número de pilotos e etapas | aceito |

Os números 0002 e 0004 a 0007 entram na próxima PR de ADRs. O 0009 do rascunho foi absorvido pelo ADR-0008 e não será
usado.
