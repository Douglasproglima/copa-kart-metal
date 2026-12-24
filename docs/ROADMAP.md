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
- [x] T1.4 · O keep-alive · DevOps · #151 e #172 · 20/12/2026. A primeira rodada agendada, run 50656925677, verde e com HTTP 200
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
- [x] T2.8 · O README da Fase 2 · Desenvolvedor · feito ao longo das PRs das telas e das releases, sem o tempo de lançamento medido, que fica para o dia da Etapa 1 · 24/12/2026
- [x] U1 · O Início mostra o nome do campeonato cadastrado, e não um texto fixo (DD-056) · Desenvolvedor · #93 · 19/12/2026
- [x] U4 · O detalhe do piloto mostra a posição e o bônus de cada etapa (DD-056) · Desenvolvedor · #91 · 19/12/2026
- [x] U7 · O selo do peso fica cinza na etapa cancelada (DD-056) · Desenvolvedor · #100 · 19/12/2026
- [x] A3 · A versão `1.0.0` nos `package.json` (DD-056) · Desenvolvedor · #86 · 19/12/2026
- [x] T2.9 · Os pilotos confirmados da próxima etapa, sujeitos a alteração (DD-061) · Desenvolvedor · #104 · 19/12/2026
- [x] Release `v1.0.0`, com o ok do dono · Orquestrador · #109 · 20/12/2026
- [x] U11 · O brasão da abertura com 75% da largura da tela, e no desktop limitado pela altura, com a imagem refeita
  para o tamanho novo (DD-060). Protótipo: https://claude.ai/artifact/5QmNkipkU73727tpdwf8iR · Desenvolvedor · #128 · 20/12/2026
- [x] O teste instável do axe da Classificação, aba Por etapa, no iPhone · Desenvolvedor · #113 · 20/12/2026
- [x] Release `v1.0.1`, com o ok do dono · Orquestrador · não sai: o dono escolheu uma release só, e tudo vai na `v1.1.0`

## Fase 3: a primeira etapa de verdade (16/01/2027)

Plano: `docs/plano/fase-3-primeira-etapa.md`.

- [x] Plano da Fase 3 · Planejador · #20 · 19/12/2026
- [x] T3.1 · O cadastro de 2027 na produção, com os 28 confirmados da Etapa 1 · dono · v1.0.0 · 20/12/2026
- [x] T3.2 · O ensaio no banco local, com a folha de exemplo · dono e Orquestrador · lançado pelo Orquestrador, a pedido do dono, sem PR · 20/12/2026
- [x] T3.3 · A divulgação no grupo · dono · feita pelo dono, sem PR · 20/12/2026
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

- [x] Site de divulgação, no repositório `Douglasproglima/copa-kart-metal-site`, com o botão "Instalar" que leva ao
  app (DD-055) · Site · no ar em https://douglasproglima.github.io/copa-kart-metal-site/, com os prints da v1.2.0 (#8 do site) · 21/12/2026

## v1.1.0: os ajustes da auditoria de UX

Plano: `docs/plano/v1.1.0-ajustes.md`, com a ordem e a divisão entre as duas sessões de Desenvolvedor.

Os itens vêm da auditoria de UX e UI da `develop` (DD-056) e formam a `v1.1.0` (DD-063). O dono aprovou os
protótipos de U2, U3, U5, U6 e U8, este com uma mudança (DD-064), e pediu os textos em português simples (DD-065).

- [x] U8 e o selo abaixo de 320 px · O card da etapa mostra o número grande e, ao lado, "Etapa" ou "Final", sem o
  número repetido (DD-064). Abaixo de 320 px, o selo do peso deixa de cobrir o texto · Desenvolvedor · #117 · 20/12/2026
- [x] U5 e U6 · Na Classificação, a próxima corrida vira uma faixa de uma linha, a aba Por etapa ganha as cores do
  pódio, e a Geral diz de qual etapa são os bônus (DD-064) · Desenvolvedor · #129 · 20/12/2026
- [x] U2 · O pódio no Início, depois da primeira etapa concluída (DD-064) · Desenvolvedor · #122 · 20/12/2026
- [x] U3 · O selo "Descarte ativo" com uma frase simples e o link para a seção Descarte da tela Regras (DD-064 e
  DD-065) · Desenvolvedor · #131 · 20/12/2026
- [x] T1 · Otimizar o `icon-maskable-512.png`, de 427 KB, com a margem de segurança do maskable · Desenvolvedor · #125 · 20/12/2026
- [x] D2 a D5 · Os tokens sem uso saem, entram tokens para os valores que se repetem, e o Stylelint barra `rgb`,
  `rgba`, `hsl`, cor por nome e `font-size` em px · Desenvolvedor, com o Planejador no `design-system.md` · #135 · 20/12/2026
- [x] A tabela dos textos das telas em português simples, com o antes e o depois, para o dono aprovar (DD-065) ·
  Planejador · #118 · 20/12/2026
- [x] U12 · Os textos das telas em português simples, como a tabela aprovada (DD-065) · Desenvolvedor · #141 · 20/12/2026
- [x] S1 · O site publica, duas vezes por dia, uma cópia das tabelas públicas junto com as páginas dele (ADR-0012) ·
  Site · #5 do site · 20/12/2026. O schedule do GitHub não roda, e o admin gera a cópia à mão (DD-071)
- [x] P1 · O piloto com apelido e primeiro nome, na tela como "Apelido (Nome)" (DD-067) · Desenvolvedor · #130 · 20/12/2026
- [x] F1 · Com o Supabase fora do ar, o app mostra a cópia e diz de quando ela é (ADR-0012, DD-066) · Desenvolvedor · #136 · 20/12/2026
- [x] T2 · O `npm run icons` (`scripts/generate-icons.mjs`) não desfaz a #125. Hoje ele regrava o
  `icon-maskable-512.png` em RGB, com 427 KB. Ou o script grava o PNG indexado, ou ele deixa de regravar o maskable.
  Pronto quando, numa árvore limpa, o `npm run icons` não deixa o arquivo acima de 100 KB · Desenvolvedor · #132 · 20/12/2026
- [x] O roteiro do ícone maskable no Android, na beta da `v1.1.0`, antes da release: instalar pelo Chrome e ver o
  ícone inteiro, sem corte, na tela inicial e na abertura do sistema, com print (`.claude/rules/testes.md`) ·
  Orquestrador, com o celular do dono · 20/12/2026, o dono: "apareceu inteiro, sem corte"
- [x] Q1 · O domínio e os dados: o peso formatado num lugar, um `StageStatus` só, as funções de data e de plural, e o
  que não se usa sai (A-017 a A-027) · Desenvolvedor · #143 · 20/12/2026
- [x] Q2 · O erro diz o motivo, com os textos da DD-070, e a UI perde o que não se usa · Desenvolvedor · #142 · 20/12/2026
- [x] Q3 · A próxima e a última etapa definidas só na store, a aba Por etapa com o `ckm-ranking-row` e o "Faltou", e
  os nomes do aviso da cópia · Desenvolvedor · #148 · 20/12/2026
- [x] Q5a · O dado inválido do banco vira o erro "Os dados do campeonato têm um erro", com a causa no console, e a
  constante da base de pontos com um nome que diz a conta (DD-073) · Desenvolvedor · #153 · 20/12/2026
- [x] Q5b · "Campeões do campeonato" sempre no fim, com ou sem Final, e o pódio com um degrau por posição e o
  selo "empate" (DD-073) · Desenvolvedor · #154 · 20/12/2026
- [x] Q4 · As Etapas, o card da etapa, a contagem e as Regras sem número mágico nem plural à mão · Desenvolvedor · #146 · 20/12/2026
- [x] Release `v1.1.0`, com o ok do dono · Orquestrador · #158 · 20/12/2026

## v1.2.0: os efeitos visuais e o resto da segunda auditoria

Plano: `docs/plano/v1.2.0.md`. Os efeitos esperam o voto do dono no protótipo. O formato de "dia e hora" do R2 é
"16/01 às 18:00" (DD-074).

- [x] R1 · O domínio, os dados, a store, o Início e a Classificação sem o que a segunda auditoria achou (A-028, A-030,
  A-031, A-033, A-036 a A-040, A-043 e A-044) · Desenvolvedor · #165 · 20/12/2026
- [x] R2 · Um formato só de "dia e hora", as Etapas, as Regras e o CSS sem o que a segunda auditoria achou (A-029,
  A-031, A-032, A-034, A-035, A-041 a A-044) · Desenvolvedor · #163 · 20/12/2026
- [x] U13 · O pódio com empate e com a fonte grande: cada nome numa etiqueta e, com o card estreito, a lista
  (A-046, A-047 e DD-075) · Desenvolvedor · #171 · 20/12/2026
- [x] V1 · O contraste, a sombra, a inclinação ao tocar e a troca de tela (E5, E4 e E3, DD-076) · Desenvolvedor ·
  #181 e #183 · 20/12/2026
- [x] V2 · O fogo nos escapamentos e a pista na abertura (E1 e E6a, DD-076) · Auxiliar · #178 · 20/12/2026
- [x] V3 · Os fogos dos campeões, os degraus subindo e a pista no Início (E2a, E2b e E6b, DD-076) · Auxiliar,
  depois do U13, do V1 e do V2 · #180 · 20/12/2026
- [x] V4 · O brasão com o fogo na faixa do Início, no lugar do capacete, do troféu e da bandeira (mudança do E6b,
  DD-078) · Auxiliar · #189 · 20/12/2026
- [x] Release `v1.2.0`, com o ok do dono · Orquestrador · #191 · 20/12/2026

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
| 20/12/2026 | A `v1.1.0` ganhou plano, o U8 juntou-se ao selo abaixo de 320 px, e entraram a tabela de textos e o U12. | O dono aprovou os protótipos (DD-064) e pediu os textos em português simples (DD-065). |
| 20/12/2026 | Entraram o S1 e o F1 na `v1.1.0`. | O dono quer que o app mostre os dados com o banco pausado, com a cópia no repositório do site (DD-066, ADR-0012). |
| 20/12/2026 | Entrou o P1 na `v1.1.0`, antes do F1. | O dono quer o primeiro nome do piloto ao lado do apelido (DD-067). |
| 20/12/2026 | Entraram na `v1.1.0` o T2, do `npm run icons`, e o roteiro do ícone maskable no Android. | O script desfazia a otimização da #125, e mudança de ícone do PWA se prova no aparelho. |
| 20/12/2026 | Entraram o Q1 a Q4 na `v1.1.0`, depois do U12. | O dono quer o código sem os defeitos da auditoria antes da release: "Tudo antes da v1.1.0" (DD-070). |
