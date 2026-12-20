---
name: auditar-pr
description: A revisão do Orquestrador numa PR do Copa Kart Metal, usando o produto e não só o diff, até a decisão, o merge travado na head conferida e a limpeza. Use quando o Desenvolvedor ou o Planejador avisar que abriu uma PR, para a PR que refaz a do Dependabot (DD-049) e para a release da develop para a main.
argument-hint: "<número da PR>"
---

Audite a PR $ARGUMENTS. Desconfie do resumo de quem implementou e confira a evidência real.

## 1. O que a PR diz

- `gh pr view <n> --json title,body,headRefOid,baseRefName,mergeable,files` e `gh pr checks <n>`.
- Anote a head (`headRefOid`). Toda a revisão vale para ela e só para ela.
- A base (`baseRefName`) é a `develop`. PR de tarefa contra a `main` volta para o autor trocar a base. A exceção é o
  hotfix (`.claude/rules/git-workflow.md`).
- O corpo segue o template? Cada item marcado tem prova (comando e saída, run, print)? O que não foi verificado está dito?

## 2. O CI

- O CI pode estar rodando enquanto você audita (DD-106). O merge automático só acontece com os checks verdes na head
  anotada. Para um vermelho, leia o log (`gh run view <id> --log-failed`) antes de qualquer conclusão.
- Correção de defeito: o run vermelho do teste antes do conserto existe e falha pelo motivo certo.

## 3. O diff contra as regras

- Leia o diff inteiro (`gh pr diff <n>`). Se ele for grande, use o agente `revisor-de-codigo` para uma leitura independente,
  passando o número da PR e não a sua conclusão.
- Banco: RLS na tabela nova, política só de leitura, view com `security_invoker`, tipos regenerados, teste pgTAP.
- Segredo: nenhuma chave secreta, senha ou `.env`.
- Código sem comentário.
- Arquitetura (`.claude/rules/arquitetura.md`): a direção das dependências, e os dois desvios, o atalho e a abstração
  sem uso. O que o lint não pega, a revisão pega.
- Testes que entregam valor: regra nova com teste, e nenhum teste de getter, snapshot ou mock do domínio.
- O fechamento obrigatório (`.claude/rules/git-workflow.md`, DD-058): o doc que a mudança afeta, o README
  e os prints se a tela mudou, e a limpeza. A PR diz qual doc mudou, ou por que nenhum. O que falta é ajuste, não
  aprovação. O que é de outra sessão, peça a ela antes do merge, ou registre na fila.

## 4. Usar o produto

- Num worktree só para isso, com caminho absoluto:
  `git worktree add --detach <raiz>/.claude/worktrees/orquestrador-pr<n> <head>`.
- `npm ci`, `npm run db:start` se o banco estiver parado, `npm run db:reset` depois de avisar as sessões em tarefa
  (`.claude/rules/testes.md`), `npm run build` e `npm run e2e`.
- Abrir o build servido sob `/copa-kart-metal/` no navegador, em 390x844, em 320 px de largura e em 1280x800, e passar
  pelas telas que a PR toca e pelas vizinhas.
- Mudança de PWA: o roteiro do aparelho real veio na PR. Se não veio, peça.
- Compare com a `main` publicada no GitHub Pages: o que vai mudar para o piloto na próxima release é o que a PR diz?

## 5. Decidir

- **Ajuste:** mande ao Desenvolvedor a lista do que corrigir, com o motivo e a prova de cada item. Espere a head nova e
  refaça a partir do passo 1.
- **Aprovado:** `gh pr merge <n> --auto --squash --match-head-commit <head>`, para a `develop` (DD-106). O GitHub
  mergeia quando os checks ficam verdes. Na release e no hotfix para a `main`, nunca o `--auto`.
  O que muda para o piloto ou para o admin entra na lista da próxima release, que passa pelo dono.

## 6. Depois do merge

- `gh pr view <n> --json state,mergedAt`. Só com `MERGED` siga. Com o merge automático, espere o `MERGED`: se um
  check ficou vermelho, o merge não aconteceu e a PR volta ao autor.
- Marque o item da tarefa no `docs/ROADMAP.md`, com `[x]`, o número da PR e a data (DD-106).
- Apague a branch remota, se ela ainda existir.
- Remova o seu worktree de fora da pasta: primeiro as junctions do npm, depois `git worktree remove --force`, como diz o
  `.claude/rules/limpeza.md`. Se sobrar a pasta, apague-a você mesmo, como diz a seção "Quando sobra uma pasta". O
  Supabase local fica de pé: você o para no fim do dia ou antes de uma pausa, depois de avisar
  (`.claude/rules/testes.md`).
- Avise o Desenvolvedor e o Planejador: o número, o squash e o que vem na fila.

## 7. Release (da `develop` para a `main`)

- Abra a PR da `develop` para a `main`. O corpo lista as PRs de tarefa desde a última tag e o que muda para o piloto e
  para o admin.
- Use o produto no build da `develop`, como no passo 4, passando por todas as telas.
- Mostre ao dono o resumo do que entra e espere o ok dele na conversa. Sem o ok, não há merge.
- `gh pr merge <n> --merge --match-head-commit <head> --subject "<título da PR>" --body ""`.
- Crie a tag `vX.Y.Z` no merge commit e o GitHub Release com a mesma lista.
- Confira o run de publicação do GitHub Pages e abra o app publicado.
- Se a release muda a tela ou a regra que o site de divulgação mostra, peça a atualização à `SITE-COPA-KART-METAL`
  (DD-058).
- Hotfix: depois do merge dele na `main`, abra a PR da `main` para a `develop`, com squash. A `develop` só aceita squash.
