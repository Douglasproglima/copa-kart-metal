---
name: nova-tarefa
description: Cria a branch de uma tarefa a partir da develop atualizada, num worktree próprio da sessão, com o hook de commit ligado e as dependências instaladas. Use quando o Desenvolvedor ou o DevOps for começar uma tarefa do plano ou uma correção.
argument-hint: "<nome-da-tarefa> [feat|fix|chore|docs|hotfix]"
---

Prepare a tarefa: $ARGUMENTS

1. No checkout principal, rode `git status`. Se houver alteração não commitada, pare e pergunte o que fazer com ela.
2. Confira a identidade: `git config user.email` tem de ser `Douglasproglima@gmail.com`. Se não for, pare e mostre ao dono o
   comando de correção do `.githooks/pre-commit`.
3. Monte o nome: `<tipo>/<nome>`, com o tipo do argumento (`feat` por padrão). Minúsculo, sem acento, palavras separadas
   por hífen.
4. Atualize a base: `git fetch origin` e confira que `origin/develop` é a ponta que você espera. Hotfix sai de
   `origin/main` (`.claude/rules/git-workflow.md`).
5. Crie o worktree com caminho absoluto, a partir da raiz do repositório:
   `git worktree add -b <tipo>/<nome> <raiz>/.claude/worktrees/<papel>-<nome> origin/develop`, ou
   `origin/main` para hotfix.
   Antes, veja em `git worktree list` se já existe um worktree seu que dá para reaproveitar.
6. Dentro do worktree: `git config core.hooksPath .githooks` e `npm ci`.
7. Leia a tarefa no `docs/plano/` e as regras de `.claude/rules/` que ela toca antes de escrever a primeira linha.
8. Diga ao dono o caminho do worktree e o nome da branch.
