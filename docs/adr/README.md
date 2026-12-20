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
| [ADR-0002](ADR-0002-api-so-le.md) | A API só lê, e o admin lança tudo pelo painel do Supabase | aceito |
| [ADR-0003](ADR-0003-apuracao-em-packages-shared.md) | A apuração é calculada uma vez só, em `packages/shared`, com a conta em inteiros | aceito |
| [ADR-0004](ADR-0004-stack-e-estilo.md) | Monorepo npm com Angular 22, TypeScript puro compartilhado e CSS nativo, sem Tailwind | aceito |
| [ADR-0005](ADR-0005-pwa-no-github-pages.md) | PWA no GitHub Pages, que abre sem internet com a última classificação | aceito |
| [ADR-0006](ADR-0006-um-tema-escuro.md) | Um tema só, escuro, com o design system Dark Industrial | aceito |
| [ADR-0007](ADR-0007-testes-e-acessibilidade.md) | Testes em quatro camadas e acessibilidade WCAG 2.2 AA medida | aceito |
| [ADR-0008](ADR-0008-regulamento.md) | O regulamento: pontos, bônus, descarte e desempate, para qualquer número de pilotos e etapas | aceito |
| [ADR-0010](ADR-0010-arquitetura-do-app.md) | O app em quatro camadas, com a direção das dependências imposta pelo lint | aceito |
| [ADR-0011](ADR-0011-deploy-pela-main.md) | O deploy sai da `main` por um workflow do GitHub, com o banco antes do app e a aprovação do dono | aceito |
| [ADR-0012](ADR-0012-copia-diaria-no-site.md) | Uma cópia dos dados publicada com o site, para o app mostrar quando o Supabase falha | aceito |

O número 0009 não será usado: o rascunho dele foi absorvido pelo ADR-0008.
