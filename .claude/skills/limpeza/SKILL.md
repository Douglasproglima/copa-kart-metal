---
name: limpeza
description: Lista e remove os temporários que esta sessão criou (worktrees, servidores, Supabase local, contêineres, saídas do Playwright e apps de sonda), seguindo .claude/rules/limpeza.md. Use ao terminar cada tarefa ou fase e antes de uma pausa.
---

Siga `.claude/rules/limpeza.md`. Remova só o que esta sessão criou.

1. **Liste antes de remover.**
   - `git worktree list` e, para cada worktree seu, `git -C <caminho> status --short` e `git -C <caminho> log origin/develop..HEAD --oneline`.
   - Portas ouvindo: `netstat -ano | grep -E ":(4200|4300|15320|15321|15322|15323) .*LISTENING"`.
   - `docker ps --format "{{.Names}}"` filtrando pelos nomes deste projeto.
   - `test-results/`, `playwright-report/`, os seus arquivos em `.playwright-mcp/` e as pastas do scratchpad.
   - O tamanho de cada item (`du -sh`).
2. **Não remova** worktree com arquivo modificado ou commit sem enviar, nem o que outra sessão criou. Pergunte a quem criou.
3. **Remova, um item por comando.**
   - Worktree: saia da pasta numa chamada anterior. Se ele tem `node_modules`, apague antes as junctions do npm:
     `for j in <caminho>/node_modules/@copa-kart-metal/*; do cmd //c rmdir "$(cygpath -w "$j")"; done`.
     Depois rode `git worktree remove --force <caminho>`. Se falhar, não rode `prune`: saia da pasta e repita. Se sobrar
     a pasta, siga o `.claude/rules/limpeza.md`.
   - Processo: pelo PID achado na porta, `taskkill /PID <pid> /F`. Nunca pelo nome.
   - Supabase local: não pare. Ele é o mesmo para todas as sessões, e quem o para é o Orquestrador, no fim do dia ou
     antes de uma pausa, depois de avisar as outras (`.claude/rules/testes.md`).
   - Contêiner avulso: `docker rm -v <nome>`.
   - Pasta que sobrou, criada por você (DD-036): confira que ela não está no `git worktree list` e que nada nela está
     em uso. Apague com `MSYS_NO_PATHCONV=1 cmd /c rd /s /q "<caminho do Windows>"` e confira que sumiu. Nunca `rm -rf`,
     `Remove-Item -Recurse` nem `find -delete`. Pasta de outra sessão: avise quem criou.
4. **Relate** o que saiu, quanto liberou (`df -h /c` antes e depois) e o que ficou, com o motivo e até quando.
