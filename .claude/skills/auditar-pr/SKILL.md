---
name: auditar-pr
description: A revisão do Auditor numa PR do Copa Kart Metal, usando o produto e não só o diff, até a decisão, o merge travado na head conferida e a limpeza. Use quando o Executor avisar que abriu uma PR, ou para uma PR do Dependabot.
argument-hint: "<número da PR>"
---

Audite a PR $ARGUMENTS. Desconfie do resumo de quem implementou e confira a evidência real.

## 1. O que a PR diz

- `gh pr view <n> --json title,body,headRefOid,baseRefName,mergeable,files` e `gh pr checks <n>`.
- Anote a head (`headRefOid`). Toda a revisão vale para ela e só para ela.
- O corpo segue o template? Cada item marcado tem prova (comando e saída, run, print)? O que não foi verificado está dito?

## 2. O CI

- Todos os checks verdes na head anotada. Para um vermelho, leia o log (`gh run view <id> --log-failed`) antes de qualquer
  conclusão.
- Correção de defeito: o run vermelho do teste antes do conserto existe e falha pelo motivo certo.

## 3. O diff contra as regras

- Leia o diff inteiro (`gh pr diff <n>`). Se ele for grande, use o agente `revisor-de-codigo` para uma leitura independente,
  passando o número da PR e não a sua conclusão.
- Banco: RLS na tabela nova, política só de leitura, view com `security_invoker`, tipos regenerados, teste pgTAP.
- Segredo: nenhuma chave secreta, senha ou `.env`.
- Código sem comentário.

## 4. Usar o produto

- Num worktree só para isso, com caminho absoluto: `git worktree add --detach <raiz>/.claude/worktrees/auditor-pr<n> <head>`.
- `npm ci`, `npm run db:start`, `npm run db:reset`, `npm run build` e `npm run e2e`.
- Abrir o build servido sob `/copa-kart-metal/` no navegador, em 390x844 e em 1280x800, nos dois temas, e passar pelas telas
  que a PR toca e pelas vizinhas.
- Mudança de PWA: o roteiro do aparelho real veio na PR. Se não veio, peça.
- Compare com a `main` publicada no GitHub Pages: o que mudou para o piloto é o que a PR diz?

## 5. Decidir

- **Ajuste:** mande ao Executor a lista do que corrigir, com o motivo e a prova de cada item. Espere a head nova e refaça a
  partir do passo 1.
- **Aprovado:** se a mudança altera o que o piloto vê ou o que o admin faz no painel, mostre ao dono o resumo do que entra e
  espere o ok dele. Depois, `gh pr merge <n> --squash --match-head-commit <head>`.

## 6. Depois do merge

- `gh pr view <n> --json state,mergedAt`. Só com `MERGED` siga.
- Confira o run de publicação do GitHub Pages e abra o app publicado.
- Apague a branch remota, se ela ainda existir.
- Remova o seu worktree (`git worktree remove --force`, de fora da pasta) e pare o Supabase local, se foi você que subiu.
- Avise o Executor e o Planejador: o número, o squash e o que vem na fila.
