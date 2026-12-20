---
name: fechar-tarefa
description: O fechamento obrigatório da DD-058, que toda sessão do Copa Kart Metal roda antes de dizer que terminou ou de abrir a PR. Faz a limpeza, confere branches locais e remotas, PRs abertas, e o que falta atualizar (ROADMAP, docs, DD, ADR, plano, README, prints e site). Remove o que é desta sessão e só relata o que é de outra.
---

Siga a ordem. Remova só o que esta sessão criou. O que é de outra sessão, relate a ela ou ao Orquestrador.

## 1. A limpeza

Rode a skill `/limpeza` (`.claude/rules/limpeza.md`). Ela cobre:

- os worktrees da sessão;
- o servidor ouvindo nas portas que a sessão usou: 4200, 4300 ou a `E2E_PORT`;
- os prints da sessão em `.playwright-mcp/`, pelo nome;
- o scratchpad;
- o `test-results/` e o `playwright-report/`.

O Supabase local fica de pé (`.claude/rules/testes.md`).

## 2. As branches

1. `git fetch --prune origin`.
2. Branch local cuja remota já saiu: `git for-each-ref --format='%(refname:short) %(upstream:track)' refs/heads`, as
   linhas com `[gone]`. O squash não deixa a branch como "mergeada" no git, então o `[gone]` é o sinal. Confirme com
   `gh pr list --state merged --head <branch>` e apague com `git branch -D <branch>`. Se a branch está num worktree,
   remova o worktree antes, de fora da pasta.
3. Branch remota da sessão sem PR aberta: compare `git ls-remote --heads origin` com
   `gh pr list --state open --json headRefName`. Se a PR dela foi mergeada ou fechada, apague com
   `git push origin --delete <branch>`. O repositório apaga a branch no merge (`delete_branch_on_merge`), então isso
   sobra só de PR fechada sem merge ou de push sem PR.

## 3. As PRs abertas

`gh pr list --state open --author @me --json number,title,headRefName,updatedAt`. Todas as sessões usam a mesma conta,
então a lista tem as PRs de todas. As desta sessão você reconhece pela branch.

Para cada PR desta sessão, diga se ela espera auditoria, com o aviso ao Orquestrador já mandado, ou se ficou esquecida.
A esquecida se fecha com o motivo, ou volta para a fila.

## 4. O que falta atualizar

O "Fechamento obrigatório" do `.claude/rules/git-workflow.md` (DD-058). Para cada item, diga se a mudança o afeta:

- o doc que a mudança afeta: a regra do `.claude/`, a DD, o ADR ou o plano;
- o `README.md` e os prints dele, se a tela mudou;
- o site de divulgação, se mudou a tela ou a regra que ele mostra. Quem pede à `SITE-COPA-KART-METAL` é o
  Orquestrador.

O que é de outra sessão se pede pelo Orquestrador.

O `docs/ROADMAP.md` fica de fora: o Orquestrador marca o item no merge (DD-106). Os testes que rodam antes da PR
são só os do que mudou, como diz a seção "O que rodar antes de abrir a PR" do `.claude/rules/testes.md`.

## 5. A seção da PR

O corpo da PR leva a seção `## Fechamento`, com um item por linha:

```markdown
## Fechamento

- [x] Limpeza: o worktree de prova e o servidor da porta 4300 saíram
- [ ] ROADMAP: não se aplica: o Orquestrador marca no merge
- [ ] README e prints. Não se aplica: nenhuma tela mudou
- [ ] Site. Não se aplica: nada que o site mostra mudou
```

O hook do `gh pr create` (`.claude/hooks/pr-fechamento.mjs`) nega a PR sem essa seção, ou com item sem marca e sem
"não se aplica: <motivo>". Ele roda antes do comando. Por isso o arquivo do `--body-file` se escreve numa chamada
anterior, e não no mesmo comando que cria a PR.

## 6. O relato

Diga o que saiu, o que ficou e por quê, e o que foi pedido a outra sessão. Só então diga que terminou.
