# Copa Kart Metal: instruções do projeto

Para saber em que etapa o projeto está, comece pelo `docs/ESTADO.md`. O `AGENTS.md` dá a ordem de leitura.

App PWA para acompanhar o campeonato de kart entre os amigos do Metal: as etapas, o resultado de cada etapa, a pontuação e
a classificação dos pilotos. Roda no navegador e instalado na tela inicial do Android e do iPhone. Não é comercial e não
tem fins lucrativos.

O app só lê. O admin lança os campeonatos, os pilotos, as etapas e os resultados, à mão, pelo painel do Supabase. A
pontuação e a classificação o app calcula (ADR-0003). Não existe login no app nem tela de edição. Se o prompt inicial
pedir outra coisa, ele prevalece.

A fonte de verdade do produto é o prompt inicial, guardado em `docs/plano/prompt-inicial.md`. Em conflito entre
`docs/plano/` e o prompt, o prompt prevalece: pare e relate, não improvise. As decisões que o dono tomou depois do
prompt estão em `docs/plano/decisoes-do-dono.md` e, nos pontos que tratam, valem acima dele.

## Stack

| Parte | Tecnologia | Pasta |
|---|---|---|
| App (PWA) | Angular 22 (standalone, zoneless, Signals), `@angular/service-worker`, Vitest | `apps/web/` |
| Código compartilhado | TypeScript puro: os tipos gerados do banco e as regras sem I/O | `packages/shared/` |
| Backend | Supabase: Postgres, RLS, migrations, seed e testes pgTAP | `supabase/` |
| Scripts | Node.js com TypeScript: gerar tipos e as conferências do CI | `scripts/` |
| Testes ponta a ponta | Playwright, com um iPhone (WebKit) e um Android (Chromium) | `apps/web/e2e/` |
| Hospedagem | GitHub Pages para o app, Supabase para os dados | `.github/workflows/` |
| Monorepo | npm workspaces, um só `package-lock.json` na raiz | raiz |

## Comandos

Todos rodam da raiz. A tarefa que monta o esqueleto do monorepo cria estes scripts com estes nomes, e ninguém os renomeia
sem mudar este arquivo na mesma PR.

| Comando | O que faz |
|---|---|
| `npm ci` | Instala tudo, igual ao CI |
| `npm run lint` e `npm run format:check` | ESLint e Prettier, zero aviso |
| `npm test` | Vitest do app e do `packages/shared` |
| `npm run build` | Build de produção com o `base-href` do GitHub Pages |
| `npm run e2e` | Playwright contra o build servido no mesmo caminho do GitHub Pages |
| `npm run db:start` e `npm run db:stop` | Sobe e para o Supabase local (precisa do Docker) |
| `npm run db:reset` | Recria o banco local com as migrations e o seed |
| `npm run db:test` | Testes pgTAP do banco, RLS incluída |
| `npm run db:types` | Regenera `packages/shared/src/database.types.ts` |

Antes de abrir a PR: lint, formato e build limpos, mais o unitário e o e2e só do que mudou (DD-106). Se mexeu no banco,
também o `db:reset`, o `db:test` e o `db:types` sem diferença. A suíte inteira roda no CI, e a tarefa só termina com
ele verde. O detalhe está no `.claude/rules/testes.md`.

## Arquitetura numa tela

```text
Admin ──(painel do Supabase)──▶ Postgres: tabelas com RLS, leitura anônima, nenhuma escrita pela API
                                     │
                                     │ REST (PostgREST), com a chave publicável
                                     ▼
GitHub Pages ──▶ PWA Angular ──▶ service worker: o app em cache e a última classificação para abrir sem internet
```

## Princípios

- **Engenharia sem overengineering.** Pedido do dono: Clean Code, SOLID, DRY, KISS, YAGNI, teste que entrega valor e
  E2E. As camadas, a direção das dependências, o que não se cria e o que testar estão no `.claude/rules/arquitetura.md`
  e no ADR-0010.
- **KISS e YAGNI.** A solução mais simples que atende o pedido. Abstração nova só na terceira repetição real. Nada de
  servidor próprio enquanto uma tabela, uma view ou a própria RLS resolverem.
- **O que a chave publicável lê é público na internet.** A RLS é a única porta. Toda tabela nasce com RLS ligada e só com
  política de leitura. A chave secreta nunca sai do painel do Supabase. Ver `.claude/rules/supabase.md`.
- **Celular primeiro.** A tela de referência é 390x844, num tema só, escuro. Nada rola na horizontal a partir de 320 px
  de largura. Empilhar na vertical vence rolar na horizontal.
- **Sem comentário no código.** Vale a regra de ouro do `~/.claude/CLAUDE.md`, sem exceção: nome bom no lugar de
  comentário, e o porquê vai para o commit, o teste ou o `docs/`.
- **Prova antes de afirmar.** Nenhum "passou", número ou status sem o comando rodado agora, com a saída. O que não foi
  verificado é dito como não verificado.
- **Testar o produto, não só o diff.** Build de produção servido no caminho real, celular de verdade para o que é de PWA.
  O `curl` e o teste unitário não veem o que o navegador faz.

## Quem faz o quê

O projeto roda com cinco papéis, em seis sessões do Claude Code:

- Planejador (`PLANEJADOR-KART-METAL-1.0`): o plano, os ADRs e o `.claude/`.
- Desenvolvedor (`DESENVOLVEDOR-KART-METAL-1.0` e `DESENVELVEDOR-AUXILIAR-KART-METAL-1.0`, com essa grafia, DD-048): o
  código, o `README.md` e o `LICENSE`. As duas sessões têm o mesmo papel, cada uma no próprio worktree.
- DevOps (`DEVOPS-KART-METAL`, sem o `-1.0`): o deploy e a integração. O `.github/`, os scripts de deploy e de
  keep-alive, o Supabase de produção e o Dependabot.
- Orquestrador (`ORQUESTRADOR-KART-METAL-1.0`): a auditoria e o merge, os hooks, o GitHub, e a fila das outras sessões.
- Site (`SITE-COPA-KART-METAL`, DD-055): o site de divulgação, no repositório `Douglasproglima/copa-kart-metal-site`.
  Nunca escreve neste repositório.

O papel é definido por quem abre a conversa, nunca por este arquivo. Na dúvida sobre o seu papel, pergunte antes de
agir. Regras completas em `.claude/rules/sessoes.md`.

## Idioma

- Código, nomes de tabela e coluna, e mensagens de log: inglês.
- Texto que o piloto lê na tela: português do Brasil.
- `docs/`, `.claude/`, PRs e a conversa: português do Brasil.
- Commit: Conventional Commits, tipo em inglês e descrição em português (`feat(web): mostra a classificação geral`).

## Git

Duas branches permanentes e protegidas. A `develop` é a integração e a branch padrão: cada tarefa sai dela e volta por
PR com squash. A `main` é a produção: só recebe a release, uma PR da `develop` com merge commit e o ok do dono, ou um
hotfix. O merge na `main` publica o app no GitHub Pages e ganha a tag `vX.Y.Z`. Detalhes em
`.claude/rules/git-workflow.md`.

O repositório é pessoal (conta `Douglasproglima`) e público, porque o GitHub Pages grátis exige isso. Em todo clone ou
worktree novo, rodar `git config core.hooksPath .githooks` antes do primeiro commit. Os hooks aceitam só a conta
Douglasproglima, sem coautor e com mensagem de uma linha, no commit e de novo no push.

## Onde está cada coisa

| Assunto | Arquivo |
|---|---|
| Em que etapa o projeto está | `docs/ESTADO.md` |
| As fases e as tarefas, em checklist | `docs/ROADMAP.md` |
| O plano e o estado de cada fase | `docs/plano/README.md` |
| As decisões do dono | `docs/plano/decisoes-do-dono.md` |
| Defeitos e riscos encontrados | `docs/plano/achados.md` |
| O regulamento para os pilotos | `docs/plano/regulamento.md` |
| Decisões estruturais | `docs/adr/` |
| Papéis das sessões e comunicação | `.claude/rules/sessoes.md` |
| Branches, commits, PR e merge | `.claude/rules/git-workflow.md` |
| Angular, telas e acessibilidade | `.claude/rules/frontend-angular.md` |
| Cores, fontes, componentes e marca | `.claude/rules/design-system.md` |
| PWA, service worker e GitHub Pages | `.claude/rules/pwa-github-pages.md` |
| Supabase, RLS, migrations e segredos | `.claude/rules/supabase.md` |
| Ambiente de testes e verificação | `.claude/rules/testes.md` |
| Camadas, dependências e o que testar | `.claude/rules/arquitetura.md` |
| Limpeza de temporários | `.claude/rules/limpeza.md` |
| Dependências | `.claude/rules/dependencias.md` |
| Estilo de escrita | `.claude/rules/escrita.md` |

## Skills do projeto

- `/nova-tarefa <nome>`: branch a partir da `develop` atualizada, num worktree próprio, com o hook ligado.
- `/subir-ambiente`: Docker, Supabase local, banco com seed e navegadores do Playwright.
- `/auditar-pr <número>`: a revisão do Orquestrador, usando o produto, até o merge e a limpeza.
- `/limpeza`: lista e remove o que a sessão criou.
