# Roadmap

As fases e as tarefas do Copa Kart Metal, em checklist. O detalhe de cada tarefa está no plano da fase, em
`docs/plano/`. O estado do dia está em `docs/ESTADO.md`.

Cada item: `id · título · sessão`. Quando termina, ganha `· #PR · data`. Toda PR de tarefa marca o próprio item: `[x]`,
o número da PR e a data.

Sessões: Planejador, Desenvolvedor (as duas sessões de desenvolvimento), Orquestrador e o dono.

Prazo do dono: as quatro telas no ar antes de 10/01/2027. A Etapa 1 é em 16/01/2027, às 18:00.

## Antes das fases: a estrutura e o plano

- [x] Estrutura do projeto e hooks de commit · Orquestrador · #1 · 19/12/2026
- [x] D1 · Nomes das sessões e o fluxo `develop`/`main` · Planejador · #2 · 19/12/2026
- [x] Plano da Fase 0 e os arquivos de apoio dela · Planejador · #3 · 19/12/2026
- [x] Roadmap, estado, achados, decisões do dono e `AGENTS.md` · Planejador · #4 · 19/12/2026
- [x] D2b · ADRs 0001 (banco), 0003 (apuração) e 0008 (regulamento), e o plano da Fase 1 · Planejador · #5 · 19/12/2026
- [x] D2a · Prompt inicial no repositório e os ADRs 0002, 0004, 0005, 0006 e 0007 · Planejador · #7 · 19/12/2026
- [x] D3 · O resto dos arquivos de apoio, com o regulamento genérico · Planejador · #8 · 19/12/2026
- [x] D4 · As regras de `.claude/` alinhadas ao prompt e às decisões do dono, e o `design-system.md` · Planejador · #10 · 19/12/2026

## Fase 0: o esqueleto publicado (meta 23/12/2026)

Plano: `docs/plano/fase-0-esqueleto.md`.

- [x] T0.1 · O monorepo · Desenvolvedor · #9 · 19/12/2026
- [ ] T0.2 · O Supabase local · Desenvolvedor
- [ ] T0.4 · A tela vazia publicável · Desenvolvedor
- [ ] T0.3 · O CI e o Dependabot · Desenvolvedor
- [ ] T0.5 · A publicação no GitHub Pages · Desenvolvedor
- [ ] T0.6 · O README da Fase 0 e o `LICENSE` · Desenvolvedor
- [ ] Criar o projeto de produção no Supabase · dono
- [ ] Ligar os checks no ruleset e a fonte do Pages · Orquestrador
- [ ] Release `v0.1.0`, com o ok do dono · Orquestrador

## Fase 1: o banco, a apuração e a produção (meta 30/12/2026)

Plano: `docs/plano/fase-1-banco-e-apuracao.md`, que entra com a D2b.

- [ ] T1.1 · O esquema com campeonatos · Desenvolvedor
- [ ] T1.2 · A apuração em `packages/shared` · Desenvolvedor
- [ ] Ok do dono para o `link` e o `db push` na produção · dono
- [ ] T1.3 · O banco de produção · Desenvolvedor
- [ ] T1.4 · O keep-alive · Desenvolvedor
- [ ] T1.5 · O README da Fase 1, com o guia do admin · Desenvolvedor

## Fase 2: as quatro telas e a v1.0.0 (meta 08/01/2027)

O plano da fase ainda vai ser escrito. As tarefas abaixo são o esboço aprovado e se detalham no plano.

- [ ] Plano da Fase 2 · Planejador
- [ ] O app lendo o Supabase, com o cache do service worker · Desenvolvedor
- [ ] Início, com a contagem para a próxima etapa · Desenvolvedor
- [ ] Etapas · Desenvolvedor
- [ ] Classificação, com as abas Geral e Por etapa · Desenvolvedor
- [ ] Regras · Desenvolvedor
- [ ] O brasão na abertura e na tela sem dados · Desenvolvedor
- [ ] O roteiro no Android e no iPhone de verdade · dono
- [ ] Release `v1.0.0`, com o ok do dono · Orquestrador

## Fase 3: a primeira etapa de verdade (16/01/2027)

- [ ] Cadastrar o campeonato de 2027, os pilotos e as etapas na produção · dono
- [ ] Lançar o resultado da Etapa 1 · dono
- [ ] Conferir a classificação no celular depois do lançamento · Orquestrador

## Depois da v1.0 (evoluções)

Backlog. Nada daqui entra na v1.0, e nenhum item vira tarefa antes de ter plano e ADR. Se as fases da v1.0 terminarem
antes de 10/01/2027, as evoluções começam.

- [ ] Importar o resultado da etapa do site de resultados do Kartódromo de Betim. Os riscos estão nos achados A-009 a
  A-011

## Mudanças no roadmap

| Data | O que mudou | Por quê |
|---|---|---|
| 19/12/2026 | A `develop` virou a integração e a `main`, a produção, com release e tag. | Decisão do dono: a `main` publica o app, e só deve receber o que ele aprovou. |
| 19/12/2026 | O campeonato virou configurável: pilotos, etapas, pesos e a Final são dados do admin. Entraram a D2b e a Fase 1 com o banco de campeonatos. | Decisão do dono: o app serve a outras temporadas, e a regra fixa em 30 pilotos e 7 etapas não servia. |
| 19/12/2026 | Prazo de 10/01/2027 para as quatro telas. As fases ganharam metas, e o banco de produção e o keep-alive vieram para a Fase 1. | A Etapa 1 é em 16/01/2027, e o projeto grátis pausa sem uso. |
| 19/12/2026 | Node 26 como versão do projeto. | O Angular 22 aceita o Node 22, 24 e 26, e o 26 é LTS desde 28/10/2026. Aprovado pelo Orquestrador. |
| 19/12/2026 | A licença MPL-2.0 entrou para ferramenta de teste. | Decisão do dono: o `@axe-core/playwright` e o `axe-core` são MPL-2.0 e só rodam nos testes. |
| 19/12/2026 | Uma segunda sessão de desenvolvimento entrou. | Decisão do dono: a T0.2 e a T0.4 andam juntas. |
| 19/12/2026 | Entrou a seção "Depois da v1.0 (evoluções)", com a importação do resultado do site do kartódromo. | O dono quer evoluir o app depois da v1.0. Se as fases da v1.0 terminarem antes de 10/01/2027, as evoluções começam. |
