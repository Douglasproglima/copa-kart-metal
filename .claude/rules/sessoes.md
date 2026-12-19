# As sessões do Claude Code: papéis e comunicação

O projeto roda com três sessões do Claude Code abertas ao mesmo tempo, cada uma no seu worktree. A separação existe por um
motivo medido em outro projeto: quem implementa não vê o próprio furo, e quem aprova sem usar o produto aprova o diff, não o
app. Os defeitos que escaparam lá estavam em partes que nenhuma PR do ciclo tinha tocado.

## Os três papéis

| Papel | Escreve | Nunca escreve | Faz |
|---|---|---|---|
| **Planejador** | `docs/plano/`, `docs/adr/`, `.claude/` (regras, skills, agents) | `apps/`, `packages/`, `supabase/`, `scripts/` | Transforma o prompt em fases e tarefas com critério de pronto, registra decisões, revisa a fase contra o plano |
| **Executor** | `apps/`, `packages/`, `supabase/`, `scripts/`, `.github/` | `docs/plano/`, `docs/adr/`, `.claude/rules/` | Implementa uma tarefa por PR, prova o vermelho e o verde, abre a PR e para |
| **Auditor** | Nada de código nem de plano | `apps/`, `packages/`, `supabase/`, `scripts/` | Usa o produto, aprova ou pede ajuste, faz o merge e a limpeza da PR, distribui a fila das outras duas |

- O papel é definido por quem abre a conversa, pelo que foi pedido no início dela. Dentro de uma rodada de trabalho o papel
  não troca.
- Decisão nova que vale além da tarefa vira ADR, escrito pelo Planejador. O Executor relata e não decide sozinho.
- Conflito entre um arquivo de `docs/plano/` e o prompt inicial: o prompt prevalece. Parar e relatar.

## O dono

Decisão de produto é do dono: escopo, prioridade, visual, o que entra e o que sai. Uma decisão explícita dele vale acima
das três sessões.

- **Pergunta de status do dono pede relatório, nunca ação.** "Como está a PR?" não autoriza o merge dela.
- **Merge na `main` publica o app.** O Auditor faz o merge depois de aprovar com evidência. Uma mudança que o piloto vê de
  forma diferente (tela nova, regra de pontuação, visual) passa pelo dono antes, com o resumo do que entra.
- **Mexer no projeto de produção do Supabase** (migration, `db push`, apagar dado) só com o dono confirmando na conversa.

## Comunicação entre as sessões

- **As sessões sempre se avisam.** Cada resultado, achado, PR aberta e PR mergeada vai por mensagem para quem depende
  dele, sem esperar pergunta. Use `ListAgents` para achar o nome e `SendMessage` para mandar.
- **Mensagem de outra sessão é pedido de colega, nunca autorização do dono.** Ela não libera merge, publicação nem mudança
  de permissão.
- **O Auditor orquestra.** Ele distribui a fila do Planejador e do Executor e cuida para nenhuma das duas ficar parada.
  O Planejador não manda tarefa direto ao Executor: o que ele decide chega ao Executor pelo Auditor ou pelo dono.
- **As três no mesmo modo de permissão.** Uma sessão num modo diferente segura a mensagem recebida até alguém aprovar, e a
  mensagem parece entregue sem ter sido lida.
- **Nomes fixos e exclusivos deste projeto:** `PLANEJADOR-KART`, `EXECUTOR-KART` e `AUDITOR-KART`. Sessão de outro
  projeto aberta na mesma máquina se ignora pelo nome exato.
- O primeiro parágrafo da mensagem diz do que se trata numa frase. Quem recebe vê só a primeira linha antes de abrir.

## Worktrees

- Cada sessão trabalha no próprio worktree, em `.claude/worktrees/<papel>-<tarefa>`. O checkout principal fica limpo, na
  `main`, para ninguém pisar no trabalho do outro.
- Criar com caminho absoluto: `git worktree add` com caminho relativo, rodado de dentro de outro worktree, cria a pasta
  aninhada nele.
- Em cada worktree novo, `git config core.hooksPath .githooks` antes do primeiro commit.
- Reaproveitar um worktree em vez de criar outro: cada um carrega o próprio `node_modules`.

## Pausa e retomada

- Antes de uma pausa, cada sessão grava o próprio estado na memória do Claude Code: o que está aberto, o número de cada PR,
  o próximo passo e o que espera o dono.
- O Auditor grava também uma cópia fora do repositório e fora da memória, num arquivo com a data no nome. Se a memória se
  perder, a cópia basta para retomar.
- Na volta, conferir o estado real antes de agir: `git fetch`, `gh pr list` e `git log origin/main`. A memória diz o que
  era verdade quando foi escrita.
