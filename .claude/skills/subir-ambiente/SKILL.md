---
name: subir-ambiente
description: Monta e confere o ambiente local de testes do Copa Kart Metal (Node, dependências, Docker, Supabase local com seed, testes do banco e navegadores do Playwright). Use ao clonar, ao trocar de máquina ou quando um teste falhar por ambiente.
---

Monte o ambiente seguindo `.claude/rules/testes.md`, um passo por vez, e pare no primeiro que falhar, com a saída do erro.

1. `node -v` bate com o `.nvmrc`. Se não bater, diga a versão esperada e pare.
2. `npm ci` na raiz.
3. `docker info` responde. Se não responder, peça ao dono para abrir o Docker Desktop e pare.
4. Veja se a porta da API do Supabase local (15321) já está em uso por outro projeto:
   `netstat -ano | grep ":15321 .*LISTENING"`. Se estiver, não derrube o outro projeto. Diga ao dono qual processo é
   e pare.
5. `npm run db:start`, e depois `npx supabase status` para mostrar a URL da API e do Studio.
6. `npm run db:reset` e `npm run db:test`.
7. `npx playwright install chromium webkit`.
8. `npm test` e `npm run build`.

No fim, relate cada passo com o resultado real. Diga também o que ficou rodando (o Supabase local) e como parar:
`npm run db:stop`.
