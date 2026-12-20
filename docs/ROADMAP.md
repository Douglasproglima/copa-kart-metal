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
- [x] T0.2 · O Supabase local · Desenvolvedor · #24 · 19/12/2026
- [x] T0.4 · A tela vazia publicável · Desenvolvedor · #15 · 19/12/2026
- [x] Plano do deploy e da integração com o GitHub e o Supabase · DevOps · #23 · 19/12/2026
- [x] T0.3 · O CI e o Dependabot · DevOps · #28 · 19/12/2026
- [x] T0.5 · A publicação no GitHub Pages · DevOps · #26 · 19/12/2026
- [x] T0.6 · O README da Fase 0 e o `LICENSE` · Desenvolvedor · #37 · 19/12/2026
- [x] Criar o projeto de produção no Supabase · dono · 19/12/2026
- [x] Ligar os checks no ruleset e a fonte do Pages · Orquestrador · 19/12/2026
- [x] Release `v0.1.0`, com o ok do dono · Orquestrador · #38 · 19/12/2026

## Fase 1: o banco, a apuração e a produção (meta 30/12/2026)

Plano: `docs/plano/fase-1-banco-e-apuracao.md`, que entra com a D2b.

- [x] T1.0 · As regras de arquitetura no lint e na cobertura · Desenvolvedor · #31 · 19/12/2026
- [x] T1.1 · O esquema com campeonatos · Desenvolvedor · #39 · 19/12/2026
- [x] T1.2 · A apuração em `packages/shared` · Desenvolvedor · #42 · 19/12/2026
- [x] O projeto de produção, o Environment `supabase-production` com o secret, e a integração nativa desconectada · dono · 19/12/2026
- [x] T1.3 · O job `migrations` e o banco de produção · DevOps · #44, #55, #57 e #63 · 19/12/2026
- [ ] T1.4 · O keep-alive · DevOps
- [x] T1.5 · O README da Fase 1, com o guia do admin · Desenvolvedor · #45 · 19/12/2026
- [x] Release `v0.2.0`, com o ok do dono, e o esquema na produção com a tag `v0.2.1` (#55, #57 e #63) · Orquestrador · #51 · 19/12/2026

## Fase 2: as quatro telas, a v1.0.0 e a v1.0.1 (meta 08/01/2027)

Plano: `docs/plano/fase-2-telas.md`.

- [x] Plano da Fase 2 · Planejador · #11 · 19/12/2026
- [x] O e2e do CI com o Supabase local · DevOps · #34 · 19/12/2026
- [x] T2.1 · Os dados no app · Desenvolvedor · #41 e #48 · 19/12/2026
- [x] T2.2 · O casco do app, com o brasão e os avisos de PWA · Desenvolvedor · #47 #53 #62 · 19/12/2026
- [x] T2.5 · A tela Etapas · Desenvolvedor · #65 · 19/12/2026
- [x] T2.3 · A tela Início · Desenvolvedor · #56 · 19/12/2026
- [x] T2.4 · A tela Classificação · Desenvolvedor · #52 · 19/12/2026
- [x] T2.6 · A tela Regras · Desenvolvedor · #62 · 19/12/2026
- [x] T2.7 · O roteiro no Android e no iPhone de verdade · dono · #81 · 19/12/2026
- [x] A abertura animada e o ícone `any` com o brasão (DD-054), com o roteiro no aparelho, porque muda o manifesto ·
  Desenvolvedor · #84 · 19/12/2026
- [ ] T2.8 · O README da Fase 2 · Desenvolvedor
- [x] U1 · O Início mostra o nome do campeonato cadastrado, e não um texto fixo (DD-056) · Desenvolvedor · #93 · 19/12/2026
- [x] U4 · O detalhe do piloto mostra a posição e o bônus de cada etapa (DD-056) · Desenvolvedor · #91 · 19/12/2026
- [x] U7 · O selo do peso fica cinza na etapa cancelada (DD-056) · Desenvolvedor · #100 · 19/12/2026
- [x] A3 · A versão `1.0.0` nos `package.json` (DD-056) · Desenvolvedor · #86 · 19/12/2026
- [x] T2.9 · Os pilotos confirmados da próxima etapa, sujeitos a alteração (DD-061) · Desenvolvedor · #104 · 19/12/2026
- [x] Release `v1.0.0`, com o ok do dono · Orquestrador · #109 · 20/12/2026
- [ ] U11 · O brasão da abertura com 75% da largura da tela, e no desktop limitado pela altura, com a imagem refeita
  para o tamanho novo (DD-060). Protótipo: https://claude.ai/artifact/5QmNkipkU73727tpdwf8iR · Desenvolvedor
- [x] O teste instável do axe da Classificação, aba Por etapa, no iPhone · Desenvolvedor · #113 · 20/12/2026
- [ ] Release `v1.0.1`, com o ok do dono · Orquestrador

## Fase 3: a primeira etapa de verdade (16/01/2027)

Plano: `docs/plano/fase-3-primeira-etapa.md`.

- [x] Plano da Fase 3 · Planejador · #20 · 19/12/2026
- [x] T3.1 · O cadastro de 2027 na produção, com os 28 confirmados da Etapa 1 · dono · v1.0.0 · 20/12/2026
- [ ] T3.2 · O ensaio no banco local, com a folha de exemplo · dono e Orquestrador
- [ ] T3.3 · A divulgação no grupo · dono
- [ ] T3.4 · O dia da corrida: lançar o resultado da Etapa 1 · dono
- [ ] T3.5 · A conferência do app contra a conta à mão · Orquestrador
- [ ] T3.6 · Os achados e o hotfix, se houver · Orquestrador

## Fase 4: Integração com o Kartódromo de Betim (estudo, depois da v1.0)

Nada daqui entra na v1.0: o resultado da v1.0 é digitado à mão (DD-028). A fase começa por um estudo e só vira tarefa
com plano e ADR (DD-034). Se as fases da v1.0 terminarem antes de 10/01/2027, o estudo começa.

- [ ] O estudo: a API do site de resultados, o PDF oficial e os riscos (achados A-009 a A-011) · Planejador
- [ ] O ADR da importação: de onde vem o dado, onde a chave secreta roda e como o nome real vira apelido · Planejador
- [ ] O plano da fase · Planejador

## Fora das fases do app

- [ ] Site de divulgação, no repositório `Douglasproglima/copa-kart-metal-site`, com o botão "Instalar" que leva ao
  app (DD-055) · Site

## v1.1.0: os ajustes da auditoria de UX

Os itens vêm da auditoria de UX e UI da `develop` (DD-056) e formam a `v1.1.0` (DD-063). As mudanças de tela, U2, U3,
U5, U6 e U8, passam antes por um protótipo do Planejador, e o dono aprova (DD-062).

- [ ] Abaixo de 320 px de largura (200% de zoom sobre 390 px dá 195 px), o selo do peso cobre o título do card da
  etapa. Fica abaixo do piso de 320 px do ADR-0007. A medida da sessão auxiliar não achou defeito em 320 px nem em
  1280 px a 200% · Desenvolvedor

- [ ] U2 · Um mini-pódio no Início, útil depois da Etapa 1 · Desenvolvedor
- [ ] U3 · Explicar o "Descarte ativo" na própria tela, ou ligar o selo à seção da tela Regras · Desenvolvedor
- [ ] U5 · O card "Próxima corrida" da Classificação ocupa espaço demais · Desenvolvedor
- [ ] U6 · As cores do pódio na aba Por etapa, e "na última etapa" junto dos bônus da Geral · Desenvolvedor
- [ ] U8 · O número grande e o título "Etapa N" repetem a mesma informação · Desenvolvedor
- [ ] D2 · Tokens sem uso saem ou viram reserva anotada no `tokens.css`. Candidatos: `danger-strong`,
  `duration-base`, `font-size-display`, `radius-lg`, `radius-full`, `shadow-amber-glow`, `text-muted` e `z-toast` ·
  Desenvolvedor, com o Planejador no `design-system.md`
- [ ] D3 e D4 · Tokens para o `letter-spacing: 0.06em`, que se repete, e para os tamanhos `1.5rem`, `12rem` e
  `2.125rem` · Desenvolvedor, com o Planejador no `design-system.md`
- [ ] D5 · O Stylelint também barra `rgb`, `rgba`, `hsl`, cor por nome e `font-size` em px · Desenvolvedor
- [ ] T1 · Otimizar o `icon-maskable-512.png`, de 427 KB, com a margem de segurança do maskable · Desenvolvedor
- [ ] Release `v1.1.0`, com o ok do dono · Orquestrador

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
| 19/12/2026 | A seção "Depois da v1.0 (evoluções)" virou a Fase 4, Integração com o Kartódromo de Betim, começando por um estudo. | O dono confirmou que a integração é uma fase futura, depois da v1.0 (DD-034). |
| 19/12/2026 | A T0.3, a T0.5, a T1.3 e a T1.4 passaram do Desenvolvedor para a sessão DevOps. | O dono abriu a sessão `DEVOPS-KART-METAL` para o deploy e a integração (DD-039). |
| 19/12/2026 | A Fase 1 ganhou a release `v0.2.0`, e a T1.3 passou a entregar o job `migrations` do `deploy.yml`. | O dono aceitou o caminho do ADR-0011: o esquema vai à produção por release, com a aprovação dele no Environment (DD-043 e DD-045). |
| 19/12/2026 | Entrou a seção "Ajustes depois da v1.0", com o selo do peso abaixo de 320 px. | A auditoria de acessibilidade antes da v1.0 achou o caso abaixo do piso do ADR-0007. |
| 19/12/2026 | A Fase 2 ganhou a abertura animada antes da `v1.0.0`. | O dono decidiu que ela entra na `v1.0.0` (DD-054). |
| 19/12/2026 | Entrou a seção "Fora das fases do app", com o site de divulgação. | O dono abriu a sessão do site, num repositório próprio (DD-055). |
| 20/12/2026 | O U11 e o teste instável do axe saíram da `v1.0.0` e entraram na `v1.0.1`. | A `v1.0.0` saiu antes, com os confirmados da Etapa 1. O dono escolheu a medida do brasão depois do protótipo (DD-060). |
| 19/12/2026 | Entraram U1, U4, U7 e A3 antes da `v1.0.0`, e nove itens da auditoria de UX e UI em "Ajustes depois da v1.0". | O dono decidiu, com a auditoria na mão, o que entra na `v1.0.0` (DD-056). |
| 20/12/2026 | A seção "Ajustes depois da v1.0" virou a `v1.1.0`, com a linha da release. | Decisão do dono: os ajustes da auditoria formam uma release própria (DD-063). |
