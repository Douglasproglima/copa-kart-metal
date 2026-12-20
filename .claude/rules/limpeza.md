# Temporários: quem cria, remove

Vale para todas as sessões. Um worktree com o build do Angular passa de centenas de MB, e o disco da máquina já ficou
sem espaço por causa de sobras de sessão.

## A regra

Quem cria um diretório, um processo ou um contêiner temporário o remove assim que não precisa mais dele, sem esperar pedido.
Antes de dizer que terminou, a sessão lista o que criou e remove. Se algo fica de propósito, o relatório diz o quê, onde,
quanto pesa e até quando.

## O que conta como temporário

| O quê | Como remover |
|---|---|
| Worktree de tarefa (`.claude/worktrees/*`) | De fora da pasta: as junctions do npm primeiro, depois `git worktree remove --force <caminho>` (seção "Worktree, o que se mediu") |
| Worktree de prova, sem branch (`.claude/worktrees/<sessão>-prova-<n>`) | Igual ao de tarefa. Prova em pasta limpa nunca é `git clone` para uma pasta temporária (`.claude/rules/testes.md`) |
| Servidor de desenvolvimento ou estático (`ng serve`, o servidor do `e2e`) | Pela porta ou pelo PID, nunca pelo nome |
| Supabase local | Fica de pé ao fim da tarefa, porque é o mesmo para todas as sessões. O Orquestrador o para no fim do dia ou antes de uma pausa, depois de avisar (`.claude/rules/testes.md`). `npx supabase stop --no-backup` só quando o banco local pode ser jogado fora, com o mesmo aviso |
| Contêiner avulso para uma medição | Criado com `--rm`. Se não foi, `docker rm -v <nome>` |
| Saída do Playwright (`test-results/`, `playwright-report/`) | Depois de lida |
| Prints do Playwright em `.playwright-mcp/` | Só os seus, pelo nome. A pasta é compartilhada entre as sessões |
| App de sonda ou de reprodução | No scratchpad da sessão, para sair junto com ele |
| Cópias de `dist`, logs grandes, dumps do banco | Depois de usados. Dump de produção sai do disco quando a migration fecha |

## O que nunca se faz

- **`docker volume prune` ou `docker system prune`.** Apagam os volumes de todos os projetos da máquina. Os volumes do
  Supabase local de cada projeto têm o nome do projeto no fim: só se toca no deste.
- **Matar processo pelo nome** (`taskkill /IM node.exe`, `taskkill /IM msedge.exe`). O Claude Code roda em Node: matar o
  `node.exe` derruba as outras sessões e a própria. Matar o navegador pelo nome fecha o do dono.
- **Apagar o que outra sessão criou.** Quem criou é avisado por mensagem e apaga.
- **Apagar um worktree com arquivo modificado ou commit sem enviar.**
- **Apagar imagem do Docker.** É cache compartilhado e só sai com o dono dizendo que sim.

## Quando sobra uma pasta

Quem cria apaga (DD-036). A sessão que criou a sobra a apaga ela mesma: a pasta que o `git worktree remove` deixou, ou
um temporário no próprio scratchpad. O dono não recebe pasta para apagar.

1. Conferir antes:
   - o caminho não aparece no `git worktree list`;
   - foi esta sessão que criou a pasta;
   - nada nela está em uso, nem servidor, nem shell aberto dentro dela.
2. Apagar: `MSYS_NO_PATHCONV=1 cmd /c rd /s /q "<caminho do Windows>"`.
   - Sem o `MSYS_NO_PATHCONV=1`, o Git Bash troca o `/q` por `Q:` e o comando falha (medido pelo Orquestrador em
     19/12/2026).
   - O `rd /s /q` não segue junction: apaga o link, não a pasta para onde ele aponta.
3. Conferir depois que a pasta sumiu (`ls <caminho>` dá erro).

Continuam proibidos o `rm -rf`, o `Remove-Item -Recurse`, que pode seguir junction, e o `find -delete`.

## Worktree, o que se mediu

- Sair da pasta do worktree numa chamada anterior ao `remove`. O Windows trava a pasta onde o shell está, e o Git para no
  meio. Sair e remover na mesma chamada também falha: o Git tira o registro e sobra a pasta (medido pelo Orquestrador em
  19/12/2026).
- Worktree em que rodou `npm ci` tem junctions: o npm liga `node_modules/@copa-kart-metal/web` à pasta `apps/web`, e
  igual para cada pacote do monorepo. O `git worktree remove --force` para na junction com "Directory not empty": o
  worktree sai do registro, e sobram uns 430 MB no disco. Medido pelo Orquestrador em 19/12/2026, com e sem junction.
- Por isso, antes do `remove`, de fora da pasta, apagar só as junctions:
  `for j in <caminho>/node_modules/@copa-kart-metal/*; do cmd //c rmdir "$(cygpath -w "$j")"; done`. O `rmdir` de uma
  junction apaga o link, não a pasta para onde ela aponta.
- Se sobrar a pasta vazia e sem entrada no `git worktree list`, ela sai com `rmdir <caminho>`, que só apaga pasta vazia.
  Se ela não estiver vazia, quem criou a apaga com o `rd /s /q` da seção "Quando sobra uma pasta".
- Se o `remove` falhar, **não** rodar `git worktree prune`. O Git já apagou o `.git` do worktree, e o `prune` o desregistra:
  a pasta fica sem dono e não dá mais para repetir o `remove`. Sair da pasta e repetir o `remove`.
- Nunca apagar a pasta do worktree por fora. O Git fica com a entrada.

## Como evitar o problema

- Criar o temporário num lugar só, o scratchpad da sessão, com um nome que diga de quem é e para quê.
- Reaproveitar worktree, build e banco local em vez de criar outro.
- Conferir o disco antes de uma rodada pesada: `df -h /c`.
- A skill `/limpeza` faz a lista e a remoção no fim de cada tarefa. A `/fechar-tarefa` a chama e confere também as
  branches, as PRs abertas e os docs (DD-059).
