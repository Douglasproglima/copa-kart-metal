# Temporários: quem cria, remove

Vale para as três sessões. Um worktree com o build do Angular passa de centenas de MB, e o disco da máquina já ficou sem
espaço por causa de sobras de sessão.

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
| Supabase local | `npm run db:stop` ao fim da tarefa. `npx supabase stop --no-backup` só quando o banco local pode ser jogado fora |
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
- **Apagar o que outra sessão criou e ainda usa.** Pede-se a quem criou, por mensagem.
- **Apagar um worktree com arquivo modificado ou commit sem enviar.**
- **Apagar imagem do Docker.** É cache compartilhado e só sai com o dono dizendo que sim.

## Quando a remoção é negada

O `rm -rf` é negado nesta máquina. **Não contornar** com `find -delete`, `rmdir /s`, `Remove-Item -Recurse` ou parecido.
Dizer ao dono o caminho exato e o peso, e pedir que ele apague ou libere.

O script autorizado `~/.claude/scripts/limpar-temporarios.ps1` hoje só conhece o repositório do NetApiFlow. Para usar aqui,
o dono precisa estendê-lo a este repositório primeiro.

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
  Se ela não estiver vazia, pedir ao dono que rode `cmd /c rd /s /q <caminho>`, que não segue junction. O
  `Remove-Item -Recurse` pode seguir a junction e apagar a pasta de destino.
- Se o `remove` falhar, **não** rodar `git worktree prune`. O Git já apagou o `.git` do worktree, e o `prune` o desregistra:
  a pasta fica sem dono e não dá mais para repetir o `remove`. Sair da pasta e repetir o `remove`.
- Nunca apagar a pasta do worktree por fora. O Git fica com a entrada.

## Como evitar o problema

- Criar o temporário num lugar só, o scratchpad da sessão, com um nome que diga de quem é e para quê.
- Reaproveitar worktree, build e banco local em vez de criar outro.
- Conferir o disco antes de uma rodada pesada: `df -h /c`.
- A skill `/limpeza` faz a lista e a remoção no fim de cada tarefa.
