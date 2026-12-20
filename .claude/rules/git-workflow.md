# Fluxo de Git

## Branches

Duas branches permanentes:

| Branch | O que é | Como recebe mudança |
|---|---|---|
| `develop` | A integração. É a branch padrão do GitHub | PR de tarefa, com squash, em uma linha |
| `main` | A produção. Cada merge nela publica o app no GitHub Pages | PR de release vinda da `develop`, com merge commit e o ok do dono. Ou PR de hotfix |

Toda tarefa nasce da `develop` atualizada, numa branch curta, e volta para a `develop` por PR com squash.

| Prefixo | Uso | Sai de e volta para |
|---|---|---|
| `feat/<nome>` | Funcionalidade nova | `develop` |
| `fix/<nome>` | Correção de defeito | `develop` |
| `chore/<nome>` | Build, CI, dependência, configuração | `develop` |
| `docs/<nome>` | Só documentação, plano, ADR ou `.claude/` | `develop` |
| `hotfix/<nome>` | Correção urgente do que já está em produção | `main` |

Nome em minúsculo, sem acento, palavras separadas por hífen. A release é a própria PR da `develop` para a
`main`. A branch `release/vX.Y.Z` só existe quando essa PR dá conflito (seção Release).

## Release

- O Orquestrador abre a PR da `develop` para a `main` e só mergeia com o ok do dono na conversa, porque o merge publica.
- O corpo da PR lista o que entra: as PRs de tarefa desde a release anterior, e o que muda para o piloto e para o admin.
- O merge é com merge commit, não squash, para a `main` guardar o histórico da `develop`. A mensagem tem uma linha só,
  como todo commit: `gh pr merge <n> --merge --match-head-commit <sha> --subject "<título da PR>" --body ""`.
- Depois do merge, a tag `vX.Y.Z` no merge commit e um GitHub Release com a mesma lista do corpo da PR.

### Quando a PR da release dá conflito

Foi o caso da `v1.0.0`, no `docs/plano/deploy.md`. O squash da #64, que levou os hotfixes da `main` para a
`develop`, não registra a `main` como ancestral. A `develop` mudou de novo as mesmas linhas, e o merge viu duas
mudanças diferentes no mesmo lugar.

O caminho oficial:

1. Uma branch `release/vX.Y.Z` sai da `develop` atualizada.
2. Nela, um merge da `main` que fica com a árvore da `develop`. O que a `main` tem e a `develop` não tem já
   chegou à `develop` pela PR do hotfix.
3. A prova: `git diff origin/develop` na branch sai vazio. Se não sair, a branch leva algo que a `develop` não tem, e
   o caminho para.
4. A PR da release sai dessa branch para a `main`, com o mesmo merge commit e o mesmo ok do dono.

Depois de uma release mergeada, a `develop` é ancestral da `main`, e a próxima release não tem o conflito. Ele volta
se um hotfix entrar no meio e a `develop` mexer de novo nas linhas dele.

## Hotfix

- Só para defeito em produção que não pode esperar a próxima release.
- `hotfix/<nome>` sai da `main` atualizada e volta por PR para a `main`, com squash e o ok do dono. Depois do merge, uma
  tag de correção (`vX.Y.Z` com o último número somado).
- Logo depois, o Orquestrador abre a PR da `main` para a `develop`, com squash, para a correção não se perder na próxima
  release. A `develop` só aceita squash. Depois de uma release, a base comum das duas é a ponta da `develop`, então o
  squash leva só a correção. Na release seguinte, o merge commit encontra a mesma mudança dos dois lados. Se a
  `develop` mexeu de novo nas mesmas linhas, dá conflito, e o caminho é o da seção Release.

## Proteção das branches

A proteção é por ruleset, em Settings, Rules. Quem configura é o Orquestrador. Em vigor:

| Alvo | Regras |
|---|---|
| `develop` | PR obrigatória, só squash, histórico linear, sem force-push e sem apagar |
| `main` | PR obrigatória, merge commit (release) ou squash (hotfix), sem force-push e sem apagar |
| Tags `v*` | Não podem ser apagadas nem movidas |

- Nenhuma exceção (bypass), nem para quem administra o repositório.
- O CI verde obrigatório entra nos rulesets quando o primeiro workflow existir.

## Antes do primeiro commit

- Todo commit sai com a conta Douglasproglima (`Douglasproglima@gmail.com`). A máquina tem contas de outros projetos, e
  um commit com qualquer uma delas obriga a reescrever o histórico. O `.githooks/pre-commit` recusa autor ou committer
  com outro e-mail.
- Sem `Co-Authored-By` e sem "Generated with Claude Code", nem no commit nem na PR. O `.githooks/commit-msg` recusa as
  duas e a mensagem com mais de uma linha.
- O `.githooks/pre-push` confere tudo de novo em cada commit que vai sair, porque rebase, merge, revert e cherry-pick
  gravam commit sem passar pelo `pre-commit`. Ele confere só o que ainda não está em nenhuma branch remota, então o
  squash e o merge commit feitos pelo GitHub, com committer do GitHub, não travam quem atualiza a branch. Se não
  conseguir listar os commits, recusa.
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
- A PR de tarefa não toca no `docs/ROADMAP.md` (DD-106). Quem marca o item, com `[x]`, o número da PR e a data, é o
  Orquestrador, no merge. Três PRs no mesmo dia entraram em conflito só no ROADMAP e rodaram o CI de novo.
  - O check "fechamento" do CI falha quando a PR muda `apps/` ou `packages/` sem o ROADMAP no diff e sem a linha que
    o dispensa. O corpo leva: "ROADMAP: não se aplica: o Orquestrador marca no merge".
- Quem abre a PR para ali. Empurrar a branch e abrir a PR não pedem confirmação.

### Fechamento obrigatório

Toda PR fecha o que a mudança tocou, sem esperar pedido (DD-058). Antes de pedir a auditoria:

- a limpeza do `.claude/rules/limpeza.md`: worktree de prova, servidor, contêiner e saída do Playwright;
- o doc que a mudança afeta: a regra do `.claude/`, a DD, o ADR ou o plano;
- o `README.md` e os prints dele, se a tela mudou;
- o site de divulgação, se mudou a tela ou a regra que ele mostra. Quem pede à `SITE-COPA-KART-METAL` é o
  Orquestrador.

O item do `docs/ROADMAP.md` não entra: o Orquestrador o marca no merge (DD-106).

Cada sessão escreve só nos próprios arquivos (`.claude/rules/sessoes.md`). O doc que é de outra sessão se pede pelo
Orquestrador, e a PR diz que pediu. O corpo da PR diz qual doc mudou, ou por que nenhum muda.

A automação (DD-059):

- a skill `/fechar-tarefa` faz tudo isso, e também confere as branches locais e remotas e as PRs abertas. Toda
  sessão a roda antes de dizer que terminou;
- o corpo da PR leva a seção `## Fechamento`, com cada item marcado ou com "não se aplica: <motivo>". O hook do
  `gh pr create` (`.claude/hooks/pr-fechamento.mjs`) nega a PR sem ela;
- no fim de cada resposta, o hook `.claude/hooks/sobras-da-sessao.mjs` avisa, sem bloquear, do worktree e da branch
  `[gone]` e do servidor nas portas do app. O aviso só volta quando a lista muda.

## Merge

- **Merge na `main` é publicação.** O workflow do GitHub Pages roda a cada push na `main`. Por isso a `main` só recebe
  release e hotfix (seções acima).
- PR de tarefa para a `develop`: o Orquestrador audita com o CI rodando e, ao aprovar, liga o merge automático,
  travado na head que ele conferiu: `gh pr merge <n> --auto --squash --match-head-commit <sha>` (DD-106). O GitHub
  mergeia sozinho quando os checks obrigatórios ficam verdes. Com ele ligado, ninguém empurra na branch. Para
  pedir ajuste depois, o Orquestrador desliga antes, com `gh pr merge <n> --disable-auto`, e a auditoria recomeça.
- O merge automático vale só para a `develop`. A release e o hotfix na `main` continuam com o ok do dono e o merge à
  mão, sem `--auto`.
- No merge, o Orquestrador marca o item da tarefa no `docs/ROADMAP.md` (DD-106).
- O squash leva o título da PR e o corpo vazio.
- PR só de documentação (todo arquivo do diff é `.md`, inclusive o README e as regras e skills do `.claude/`): quem
  abriu mergeia sem esperar o CI completo, sem perguntar a cada etapa (DD-107). Os jobs pesados saem `skipping`, e
  o merge espera só o `changes` e o `fechamento`, que levam segundos. Um `.json`, `.yml`, `.ts` ou `.mjs` no diff,
  como o `.claude/settings.json` ou um hook, já tira a PR dessa exceção.
- Enquanto o repositório não tem CI, a exceção acima não vale: o Orquestrador mergeia todas as PRs, inclusive as só de
  documentação.

## Depois do merge

- Reler o estado antes de apagar qualquer coisa: `gh pr view <n> --json state,mergedAt`. Só com `MERGED`.
- Apagar a branch remota, se o `--delete-branch` não tiver rodado.
- Remover o worktree da tarefa (`.claude/rules/limpeza.md`).

## Nunca

- `git push --force` na `main` ou na `develop`.
- Commit direto na `main` ou na `develop`.
- PR de tarefa (`feat`, `fix`, `chore`, `docs`) para a `main`.
- Reescrever histórico já publicado.
- Commitar `.env`, chave secreta do Supabase ou senha do banco. Se acontecer, a chave é trocada no painel na hora: apagar o
  commit não basta, porque o repositório é público.
- Escrever `@nome` solto em PR ou comentário sem querer notificar a pessoa.
