# Prompt inicial: Copa Kart Metal 2027

> **Cópia no repositório.** Este é o prompt v2.1 do dono, com três ajustes e nada mais: os nomes das sessões de hoje,
> sem travessão e sem os caminhos da máquina do dono. As decisões que o dono tomou depois dele estão em
> `decisoes-do-dono.md`, que vale acima deste prompt nos pontos que trata. O campeonato configurável, por exemplo, muda
> as §1, §3, §5 e §6: os números de 2027 aqui são os daquele campeonato, não do app.

> **Como usar:** este arquivo é o prompt inicial do dono. Ele fica no repositório como `docs/plano/prompt-inicial.md` e
> é entregue à sessão **Planejador** (`PLANEJADOR-KART-METAL-1.0`), com acesso à pasta de planejamento do dono.
> Versão 2.1 · 19/12/2026. O repositório é público: este texto não leva nome completo, telefone nem foto de ninguém.
>
> **Caminhos:** os que começam por `Design System/`, `Arquitetura/`, `Docs/adr/` ou `Ideias/` são da **pasta de
> planejamento** acima (somente leitura para o Claude Code). Os que começam por `apps/`, `packages/`, `supabase/`, `docs/` ou
> `.claude/` são do **repositório**. Arquivos `.docx` e as pastas `Docs/AdrsBackend` e `Docs/AdrsFrontend` são antigos: ignorar.

## 1. O produto

Um PWA para o campeonato de kart entre amigos que curtem rock e heavy metal: **30 pilotos, 7 etapas em 2027**. Mostra a
classificação, as etapas e as regras, no celular, inclusive sem internet no kartódromo. Não é comercial.

- **Quem usa:** os pilotos e quem acompanha. Ninguém faz login.
- **Quem alimenta:** o admin, pelo Table Editor do painel do Supabase, depois de cada etapa.
- **Quatro telas:** Início, Classificação, Etapas e Regras.
- **Fora do escopo de 2027:** login, tela de edição, chat, notificação push, pagamento, telemetria, grid invertido, tema
  claro, domínio próprio.

## 2. Respostas às decisões que o plano esperava

| Pergunta do `docs/plano/README.md` | Resposta |
| :--- | :--- |
| As telas e o que cada uma mostra | §4 |
| O modelo do banco e como a classificação se forma | Banco com **só os resultados brutos**; pontos e classificação **calculados no app**, em `packages/shared`, a partir da matriz oficial. Nada de pontos lançados à mão nem view de classificação. §5 e §6 |
| Tema escuro desde o início ou depois | **Só tema escuro**, desde o início. Não haverá tema claro em 2027 |
| Domínio próprio ou github.io | `douglasproglima.github.io/copa-kart-metal/` |

Isso ajusta uma frase do `CLAUDE.md` ("quem lança resultado, pontuação e classificação é o admin"): o admin lança **só o
resultado**; pontuação e classificação saem da conta do app.

## 3. O regulamento

Fonte de máquina: `Design System/championship-rules.json` (v2.0.1), que vai para `packages/shared/src/`. Texto para os
pilotos: `Ideias/Copa Kart Metal 2027 - Regulamento.md`. Porquê: ADR-0008 e ADR-0009.

- Pesos: etapas 1 e 2 = 1.0, 3 e 4 = 1.2, 5 = 1.5, 6 = 1.8, **7 (Final) = 2.0**.
- Pontos base: 1º a 5º = 35, 32, 30, 28, 26; do 6º ao 30º = 31 − posição. A pontuação de cada etapa é **lida da matriz
  30 × 5** do JSON, já arredondada. Nunca calcular `peso × base`.
- Ausência ou não completar = 0 ponto de posição.
- Bônus: pole +2 (mesmo sem completar) e volta mais rápida +2 (só se completar).
- Descarte: a etapa de menor total (posição + bônus) entre a 1 e a 6; o bônus sai junto; a Etapa 7 nunca; só vale com 2 ou
  mais etapas concluídas entre a 1 e a 6.
- Desempate: vitórias → mais 2º, mais 3º… até 30º → posição na Etapa 7 → etapa mais recente em que algum dos empatados foi
  classificado → sorteio (`drivers.draw_order`). Inclui a etapa descartada; bônus não contam.
- Caso de aceite: Piloto A (1, 1, 2, 3, 12, 15, 10) = 244 bruto e 215 com descarte; Piloto B (15, 12, 10, 8, 4, 3, 2) =
  248 e 232. B termina na frente sem nenhuma vitória.

## 4. As telas

Detalhe em `Arquitetura/FRONTEND_ANGULAR.md` §3. Modelo visual: `Design System/referencias/05-tela-classificacao-proposta.png`.
As imagens de `Ideias/*.jpg` são só inspiração (têm 5 abas, brilho em tudo e uma tabela de pontos errada).

| Rota | O que mostra |
| :--- | :--- |
| `/inicio` | Próxima etapa com contagem regressiva, local e peso; atalho para a classificação |
| `/classificacao` | Geral (com descarte) e por etapa: posição, variação (▲/▼ com número), apelido, pontos inteiros, bônus, selo de descarte |
| `/etapas` | As 7 etapas: data, local, peso, situação e vencedor; a Final em destaque |
| `/regras` | Matriz 30 × 5, bônus, descarte e desempate, tudo lido do JSON |

Barra inferior fixa com as 4 abas. Toda tela trata carregando, sem internet com cache (com o horário da última
atualização) e erro (inclusive o projeto do Supabase pausado).

## 5. O banco

Detalhe e rascunho de migration testado: `Arquitetura/BANCO_DE_DADOS.md` e `Arquitetura/sql/`. Decisões: ADR-0001 e
ADR-0002.

- Tabelas `drivers`, `stages` e `race_results`. Peso e Final gerados a partir do número da etapa.
- Integridade em constraints (o painel não valida): posição única na etapa, uma pole e uma volta mais rápida por etapa,
  volta mais rápida só para quem completou.
- RLS só leitura; nenhuma política de escrita; nenhum `security definer`.
- Dado mínimo: apelido, número do kart, foto opcional com ok. Seed com nomes fictícios.

## 6. A apuração

Funções puras em `packages/shared`, com Vitest, **antes de qualquer tela** (ADR-0003). O app busca os dados brutos e
calcula num `computed()`. Os testes cobrem: a matriz inteira contra o JSON, os bônus, a volta mais rápida sem completar,
o descarte com bônus, a Etapa 7 nunca descartada, o descarte só com 2 etapas concluídas, cada critério de desempate e o
caso de aceite da §3.

## 7. O visual

`Design System/DESIGN_SYSTEM.md` v1.1.1 (ADR-0006): um tema só, escuro; tokens `--ckm-*` em
`apps/web/src/styles/tokens.css`; **sem Tailwind** (ADR-0004); componentes `ckm-*` com os contratos do §6; alvo de toque de
48 px; texto escuro sobre laranja e âmbar; números com `.ckm-num`. O `Design System/README.md` traz o rascunho da regra
`.claude/rules/design-system.md`.

## 8. PWA e publicação

ADR-0005 e as regras de `.claude/rules/pwa-github-pages.md`. Ícones a partir de `icon-pwa-maskable-proposta.jpg`,
`favicon.svg` pronto, `favicon-32.png` do monograma. Workflow agendado de keep-alive para o Supabase não pausar entre as
etapas.

## 9. O que o Planejador faz com este prompt

1. Registrar os ADRs de `Docs/adr/` (pasta de planejamento) em `docs/adr/` como `ADR-NNNN-<assunto>.md`, no formato do
   repositório, e atualizar o índice.
2. Criar `.claude/rules/design-system.md` a partir do rascunho do `Design System/README.md`.
3. Ajustar o `CLAUDE.md` e as regras onde este prompt muda algo: o admin lança só o resultado; um tema só; toque de 48 px;
   keep-alive.
4. Escrever as fases em `docs/plano/`, com tarefas e "Pronto quando". Sugestão:

| Fase | Entrega |
| :--- | :--- |
| 0 | Esqueleto: monorepo, CI, Supabase local, GitHub Pages publicando uma tela vazia com o tema e os ícones |
| 1 | Banco (migration, seed fictício, pgTAP) e a apuração em `packages/shared` com todos os testes da §6 |
| 2 | As 4 telas, os três estados e os banners de PWA |
| 3 | Roteiro no Android e no iPhone, keep-alive e a primeira etapa lançada de verdade |

5. Copiar os arquivos de apoio para `docs/plano/apoio/` (tabela abaixo), para que o Desenvolvedor não dependa do Drive.
6. Criar, nas fases 0 e 1, as tarefas do Desenvolvedor que levam cada arquivo de apoio ao destino final. O Planejador não escreve
   em `apps/`, `packages/` nem `supabase/` (`.claude/rules/sessoes.md`).

## 10. Arquivos de apoio

O Planejador copia da pasta de planejamento para `docs/plano/apoio/`. O Desenvolvedor leva cada um ao destino final, na tarefa
indicada.

| Origem (planejamento) | Cópia (Planejador) | Destino final (Desenvolvedor) | Fase |
| :--- | :--- | :--- | :--- |
| `Design System/championship-rules.json` | `docs/plano/apoio/championship-rules.json` | `packages/shared/src/championship-rules.json` | 1 |
| `Design System/tokens.css` | `docs/plano/apoio/tokens.css` | `apps/web/src/styles/tokens.css` | 0 |
| `Design System/favicon.svg`, `icon-pwa-maskable-proposta.jpg`, `monograma-favicon-proposta.jpg` | `docs/plano/apoio/icones/` | `apps/web/public/` (PNGs gerados conforme o `DESIGN_SYSTEM.md` §7.2) | 0 |
| `Design System/icons/*.svg` | `docs/plano/apoio/icones/ui/` | `apps/web/src/assets/icons/` | 2 |
| `Design System/DESIGN_SYSTEM.md` | `docs/plano/apoio/DESIGN_SYSTEM.md` | Nenhum: o Planejador resume em `.claude/rules/design-system.md` | 0 |
| `Design System/referencias/05-tela-classificacao-proposta.png` | `docs/plano/referencias/` | Nenhum | 2 |
| `Arquitetura/sql/20261219000000_schema_inicial.sql` | `docs/plano/apoio/schema_inicial.sql` | base para `npx supabase migration new schema_inicial` | 1 |
| `Arquitetura/FRONTEND_ANGULAR.md` e `Arquitetura/BANCO_DE_DADOS.md` | `docs/plano/apoio/` | Nenhum: base das tarefas | 0 |
| `Ideias/Copa Kart Metal 2027 - Regulamento.md` | `docs/plano/regulamento.md` | Nenhum | 0 |

Nada da pasta `Ideias/*.jpg` vai para o repositório: são só inspiração, e uma delas mostra um nome real.
