# Fluxo de Git

## Branches

Trunk-based. Só a `main` é permanente. Toda mudança nasce da `main` atualizada, numa branch curta, e volta por PR com
squash.

| Prefixo | Uso |
|---|---|
| `feat/<nome>` | Funcionalidade nova |
| `fix/<nome>` | Correção de defeito |
| `chore/<nome>` | Build, CI, dependência, configuração |
| `docs/<nome>` | Só documentação, plano, ADR ou `.claude/` |

Nome em minúsculo, sem acento, palavras separadas por hífen. Não existe `develop`, `release/*` nem tag: o app não tem
versão publicada para alguém instalar uma versão antiga, e o merge na `main` já publica.

## Proteção da `main`

- PR obrigatória, CI verde obrigatório, sem force-push, sem apagar a branch. Vale até para quem administra o repositório.
- Configurar no GitHub, em Settings, Branches. Os checks obrigatórios entram na proteção assim que o primeiro workflow
  existir.

## Antes do primeiro commit

- Todo commit sai com a conta Douglasproglima (`Douglasproglima@gmail.com`). A máquina tem contas de outros projetos, e
  um commit com qualquer uma delas obriga a reescrever o histórico. O `.githooks/pre-commit` recusa autor ou committer
  com outro e-mail.
- Sem `Co-Authored-By` e sem "Generated with Claude Code", nem no commit nem na PR. O `.githooks/commit-msg` recusa as
  duas e a mensagem com mais de uma linha.
- O `.githooks/pre-push` confere tudo de novo em cada commit que vai sair, porque rebase, merge, revert e cherry-pick
  gravam commit sem passar pelo `pre-commit`. Ele confere só o que ainda não está em nenhuma branch remota, então o squash
  da `main`, com committer do GitHub, não trava quem atualiza a branch. Se não conseguir listar os commits, recusa.
- O `.claude/settings.json` nega os jeitos comuns de pular os hooks (`--no-verify`, `-n`, `-c core.hooksPath`). Não é
  uma tranca completa: quem precisa pular um hook pergunta ao dono antes.
- No merge pelo GitHub, o autor do squash é a conta Douglasproglima e o committer é o próprio GitHub. O título do squash é
  o título da PR, sem corpo.
- `git config core.hooksPath .githooks` em todo clone e worktree. É configuração local, não vem sozinha num clone.

## Commits

- Conventional Commits, uma linha, tipo em inglês e descrição em português: `feat(web): mostra a classificação geral`,
  `fix(db): libera a leitura anônima da tabela de etapas`.
- Escopos: `web`, `shared`, `db`, `ci`, `docs`.
- Uma mudança lógica por commit. Várias mudanças pequenas e relacionadas cabem na mesma PR, em commits separados.
- Sem linha de coautor e sem "Generated with Claude Code".

## Antes de empurrar

- **`git add` por nome, nunca `git add .` nem `git add -A`.** Com trabalho de outra tarefa na árvore, o diretório inteiro
  leva o que não devia.
- Conferir `git status` e `git show --stat HEAD` antes do push.
- Conferir que a PR não está em conflito (`gh pr view <n> --json mergeable`). PR em conflito não roda o CI, e o vermelho
  que você espera nunca aparece.

## PR

- O título é o próprio commit do squash.
- O corpo segue o `.github/pull_request_template.md`: o quê, por quê, como verificar com os comandos exatos, e o checklist.
- Quem abre a PR para ali. Empurrar a branch e abrir a PR não pedem confirmação.

## Merge

- **Merge é publicação.** O workflow do GitHub Pages roda a cada push na `main`.
- Código: o Auditor mergeia depois de aprovar com evidência, travando na head que ele conferiu:
  `gh pr merge <n> --squash --match-head-commit <sha>`.
- PR só de documentação (todo arquivo do diff é `.md`): quem abriu mergeia assim que o CI ficar verde, sem perguntar a cada
  etapa. Um `.json`, `.yml` ou `.ts` no diff já tira a PR dessa exceção.

## Depois do merge

- Reler o estado antes de apagar qualquer coisa: `gh pr view <n> --json state,mergedAt`. Só com `MERGED`.
- Apagar a branch remota, se o `--delete-branch` não tiver rodado.
- Remover o worktree da tarefa (`.claude/rules/limpeza.md`).

## Nunca

- `git push --force` na `main`.
- Commit direto na `main`.
- Reescrever histórico já publicado.
- Commitar `.env`, chave secreta do Supabase ou senha do banco. Se acontecer, a chave é trocada no painel na hora: apagar o
  commit não basta, porque o repositório é público.
- Escrever `@nome` solto em PR ou comentário sem querer notificar a pessoa.
