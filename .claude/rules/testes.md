# Ambiente de testes e verificação

## O que cada camada prova

O que testar e o que não testar em cada camada do código está no `.claude/rules/arquitetura.md`. Aqui ficam a
ferramenta e o comando.

| Camada | Ferramenta | Prova | Comando |
|---|---|---|---|
| Domínio | Vitest, em `packages/shared`, com 100% de ramos (DD-038) | As regras do regulamento | `npm test` |
| Dados, estado, telas e UI | Vitest com `TestBed` e `HttpTestingController` | Os três estados de cada tela | `npm test` |
| Banco | pgTAP, em `supabase/tests/` | RLS ligada, leitura anônima, nenhuma escrita anônima | `npm run db:test` |
| Ponta a ponta | Playwright, em `apps/web/e2e/` | O build de produção, no caminho do GitHub Pages, contra o Supabase local com seed | `npm run e2e` |
| Aparelho real | Android e iPhone de verdade | Instalação, abrir sem internet, atualização | Roteiro abaixo |

## Montar o ambiente do zero

Na ordem. A skill `/subir-ambiente` faz o mesmo e confere cada passo.

1. **Node** na versão do `.nvmrc`, a mesma do CI. `node -v` confere.
2. **Dependências:** `npm ci` na raiz. Nunca `npm install` para montar o ambiente, porque ele reescreve o lock.
3. **Docker Desktop rodando:** `docker info` responde. O Supabase local é um conjunto de contêineres.
4. **Supabase local:** `npm run db:start`. Na primeira vez ele baixa as imagens e demora. `npx supabase status` mostra a URL
   da API (porta 15321), o banco (15322), o Studio (15323) e a chave publicável local. As portas não são as padrão do
   Supabase (54321 a 54323) porque o Windows reserva essa faixa. Estão no `supabase/config.jsonc`.
5. **Banco com dados:** `npm run db:reset` aplica as migrations e o `seed.sql`.
6. **Banco provado:** `npm run db:test`.
7. **Navegadores do Playwright:** `npx playwright install chromium webkit`, na versão do Playwright fixada no
   `package.json`.
8. **Tudo junto:** `npm test`, `npm run build` e `npm run e2e`.

## O Playwright

- Dois projetos: `android` (perfil Pixel 7, Chromium) e `iphone` (perfil iPhone 15, WebKit). O WebKit é o motor do Safari e
  pega diferença de layout que o Chromium esconde.
- O `webServer` do Playwright serve o build de produção **sob `/copa-kart-metal/`**, igual ao GitHub Pages. Servir na raiz
  esconde o defeito de caminho que só aparece publicado.
- Service worker e modo offline (`context.setOffline(true)`) se testam no projeto `android`: a inspeção de service worker
  do Playwright só existe no Chromium. O comportamento no iPhone se prova no aparelho.
- Acessibilidade com `@axe-core/playwright` em cada tela, em 390x844, no tema escuro, que é o único. Bloqueia contraste
  e violação `critical`. O resto entra na PR como aviso.
- Cada tela também em 320 px de largura, sem rolagem horizontal.
- `test-results/` e `playwright-report/` ficam no `.gitignore` e saem depois de lidos.

## O roteiro no aparelho de verdade

Para toda mudança de PWA (manifesto, service worker, ícone, instalação, atualização), antes de dizer que terminou:

1. No Android, pelo Chrome: instalar, abrir pelo ícone, conferir que abre sem a barra do navegador.
2. No iPhone, pelo Safari: Compartilhar, "Adicionar à Tela de Início", abrir pelo ícone, conferir a área segura no topo e
   na base.
3. Nos dois: modo avião, abrir o app, ver a última classificação e o aviso de quando ela foi atualizada.
4. Publicar uma versão nova e ver o aviso de atualização aparecer nos dois.

A PR traz um print de cada passo. Leitura de código, `curl` e teste unitário não provam o que o navegador faz.

## Regras de verificação

- **A prova num ambiente limpo é num worktree sem branch, nunca num `git clone` para uma pasta temporária.** Criar a
  partir do commit da PR: `git worktree add --detach <raiz>/.claude/worktrees/<sessão>-prova-<n> <sha>`, e ali rodar
  `npm ci` e o resto. Ao terminar, sair da pasta numa chamada anterior, apagar as junctions do npm e rodar
  `git worktree remove --force <caminho>`, como diz o `.claude/rules/limpeza.md`. Sem apagar as junctions, o `remove`
  deixa o `node_modules` no disco. Se sobrar a pasta, quem criou a apaga (DD-036). Um clone numa pasta temporária já
  deixou 491 MB presos.
- **Nenhum "passou" sem o comando rodado agora.** A PR cita o comando e a saída. Número dito de memória já saiu errado
  antes.
- **Correção nasce do vermelho.** O teste da correção roda e falha antes do conserto, e a PR mostra o vermelho e o verde.
  Teste que só foi visto verde não prova que guarda o defeito.
- **O que não foi verificado se diz.** "Não testei no iPhone" é uma frase válida numa PR. Omitir não é.
- **Teste instável se investiga.** Nada de `retries` para calar o vermelho. Se a causa for o tempo da máquina do CI, a PR
  diz qual e mostra as rodadas.
- **Esperar trabalho longo por arquivo de sentinela.** Apagar o resultado da rodada anterior antes de rodar de novo, para o
  aviso não disparar no arquivo velho.

## Limitações conhecidas do ambiente local

- **O banco local não valida o `apikey`.** O Kong do Supabase CLI 3.7.0 responde 200 sem a chave, com a chave certa e
  com a errada, com o auth ligado ou desligado: o `kong.yml` gerado não tem o `key-auth`. A produção recusa sem a chave.
  Por isso o `apikey` se prova de dois jeitos: o teste de cada serviço confere o cabeçalho com o
  `HttpTestingController`, e o e2e usa uma rota do Playwright (`page.route`) que responde 401 a `/rest/v1/` sem a chave
  (A-013, T2.1).

## No Windows, com o Git Bash

- Argumento que começa com `/` vira caminho do Windows (`/copa-kart-metal/` vira `C:/Program Files/Git/copa-kart-metal/`).
  Rodar com `MSYS_NO_PATHCONV=1` na frente.
- Processo em segundo plano se mata pela porta ou pelo PID. Parar a tarefa do Claude Code não mata os filhos dela: o
  servidor continua ouvindo, e a próxima rodada mede em cima do velho.
- Achar o PID pela porta: `netstat -ano | grep ":4200 .*LISTENING"`. Matar: `taskkill /PID <pid> /F`.
