---
name: subir-ambiente
description: Monta e confere o ambiente local de testes do Copa Kart Metal (Node, dependências, Docker, Supabase local com seed, testes do banco e navegadores do Playwright). Use ao clonar, ao trocar de máquina ou quando um teste falhar por ambiente.
---

Monte o ambiente seguindo `.claude/rules/testes.md`, um passo por vez, e pare no primeiro que falhar, com a saída do erro.

1. `node -v` bate com o `.nvmrc`. Se não bater, diga a versão esperada e pare.
2. `npm ci` na raiz.
3. `docker info` responde. Se não responder, peça ao dono para abrir o Docker Desktop e pare.
4. `npx supabase status`. Se o banco deste projeto já está de pé, ele é o mesmo de todas as sessões: use-o e pule para
   o passo 6.
5. Se não está, veja se a porta da API (15321) está em uso por outro projeto:
   `netstat -ano | grep ":15321 .*LISTENING"`. Se estiver, não derrube o outro projeto. Diga ao dono qual processo é
   e pare. Se não, `npm run db:start`, e depois `npx supabase status` para mostrar a URL da API e do Studio.
6. `npm run db:test`. O `npm run db:reset` só se o banco acabou de subir, ou depois de avisar as outras sessões e
   ninguém dizer que está usando (`.claude/rules/testes.md`).
7. `npx playwright install chromium webkit`.
8. `npm test` e `npm run build`.

No fim, relate cada passo com o resultado real. Diga também o que ficou rodando (o Supabase local). Ele fica de pé: quem
o para é o Orquestrador, depois de avisar as outras sessões.
