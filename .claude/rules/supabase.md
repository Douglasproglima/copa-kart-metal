# Supabase: banco, RLS, migrations e segredos

## Os dois ambientes

- **Local**, pelo Supabase CLI no Docker. É onde se desenvolve e se testa. Sobe com `npm run db:start`.
- **Produção**, um projeto só no supabase.com. O admin lança os dados ali, pelo painel. Não existe homologação: para um app
  entre amigos, o local com o seed cobre.
- Teste nunca aponta para o projeto de produção.

## O esquema só muda por migration

- Toda mudança de tabela, view, função ou política nasce de `npx supabase migration new <nome>` e vive em
  `supabase/migrations/`.
- O admin muda **dado** pelo painel (Table Editor). **Esquema** nunca muda pelo painel. Se mudou, `npx supabase db diff`
  captura a diferença numa migration antes de qualquer outra coisa.
- O mesmo vale para o que o próprio Supabase cria por fora, como a RLS automática da criação do projeto. A peça entra
  por migration, igual à produção, e a produção a marca como aplicada com a aprovação do dono (DD-051). Apagar a peça
  na produção ou abrir exceção na trava de drift não são caminhos.
- `supabase/seed.sql` tem pilotos e etapas fictícios. Nome de amigo de verdade não entra no repositório, porque ele é
  público.

## RLS: a única porta

- **Toda tabela do schema `public` nasce com RLS ligada, na mesma migration que a cria.**
- Política só de leitura, para `anon` e `authenticated`. Nenhuma política de `insert`, `update` ou `delete`. O admin escreve
  pelo painel, que entra com um papel que ignora a RLS.
- **View criada com `security_invoker = true`.** Sem isso, a view roda com o dono dela e passa por cima da RLS das tabelas
  que lê.
- Função com `security definer` só com motivo escrito no ADR. A única hoje é a `rls_auto_enable()`, que veio do
  Supabase (ADR-0011, DD-051).

## Os testes do banco

`supabase/tests/`, em pgTAP, rodando com `npm run db:test`. O CI roda os mesmos. Três testes existem desde a primeira
tabela e nunca saem:

1. Toda tabela do `public` tem RLS ligada. Uma tabela nova sem RLS derruba o CI.
2. O papel `anon` lê o que deve ler.
3. O papel `anon` não consegue `insert`, `update` nem `delete` em nenhuma tabela.

## Chaves e senhas

| O quê | Onde pode estar |
|---|---|
| URL do projeto e chave publicável (a antiga `anon`) | No código do app. É pública por desenho, e a RLS é que protege |
| Chave secreta (a antiga `service_role`) | Só no painel do Supabase. Nunca no repositório, no app, no log do CI ou na conversa |
| A URL do banco com a senha | Na máquina do dono e no secret `SUPABASE_DB_URL` do Environment `supabase-production` (ADR-0011) |
| Token de acesso do CLI | Só na máquina do dono. Nunca no GitHub |

- `.env` e `.env.*` ficam no `.gitignore`, e o `.claude/settings.json` nega a leitura deles.
- Chave vazada se troca no painel na hora. Apagar o commit não basta.

## O dado é público

Tudo o que a chave publicável lê, qualquer pessoa na internet lê. Guardar o mínimo: apelido e só o primeiro nome,
nunca o sobrenome (DD-067), número do kart, tempos, posições e pontos. Foto só com o ok da pessoa. Nunca telefone,
e-mail ou documento.

## O contrato e quem o consome

Uma mudança de tabela, coluna ou view muda um contrato. A PR que muda prova, ela mesma, que cada consumidor continua de pé:

| Consumidor | A prova na PR |
|---|---|
| Os tipos gerados | `npm run db:types` sem diferença depois do commit. O CI regenera e falha se diferir |
| O serviço do app que lê o recurso | `npm test` e `npm run e2e` verdes |
| O cache dos celulares | O `version` do `dataGroup` subiu, se o formato da resposta mudou |
| O seed | `npm run db:reset` sem erro |
| Os testes de RLS | `npm run db:test` verde |
| O trabalho do admin no painel | Uma coluna renomeada muda o lugar onde ele lança o dado: a PR diz o que muda para ele, e o dono fica sabendo antes do merge |

## Produção

- Migration chega à produção só por release, pelo `deploy.yml` (ADR-0011). A confirmação do dono é dupla: o ok da
  release na conversa e a aprovação dele no Environment `supabase-production`, na tela do GitHub (DD-047). Sessão
  nenhuma aprova deploy: o `gh api` com `pending_deployments` está negado no `.claude/settings.json`.
- Antes do push, o job compara o esquema da produção com as migrations (`npx supabase db diff --remote`). Se alguém
  mexeu pelo painel, o job para, e quem resolve é o dono.
- Migration que apaga coluna ou tabela para o job. O dono faz o dump na máquina dele,
  `npx supabase db dump --data-only --remote=<url> -f <arquivo fora do repositório>`, e só então o job segue. O plano
  grátis não tem restauração para um ponto no tempo. O dump nunca vira artefato do Actions.
- Fora do workflow, `db push` e `db dump` pedem confirmação no `.claude/settings.json`.
- `db reset` com `--linked` ou `--remote` apaga o banco de produção. Está negado no `.claude/settings.json` e não se
  contorna.
- A integração nativa do Supabase com o GitHub fica desligada (DD-044).
- O plano grátis pausa o projeto depois de dias sem nenhuma requisição (conferir o prazo no plano vigente). O
  cron-job.org faz a leitura principal, com a chave publicável, para isso não acontecer. O `keep-alive.yml` do GitHub é
  a segunda leitura: o schedule voltou a rodar em 20/12/2026, mas com atraso de horas (ADR-0005, DD-072). Se pausar
  mesmo assim, o dono reativa no painel. Enquanto isso, o app mostra a cópia dos dados publicada com o site (ADR-0012).
  O cache do service worker não entra, porque o projeto pausado responde com erro HTTP, e não com falha de rede.

## Código no servidor

A conta da pontuação nunca vai para o banco: ela é do domínio (`.claude/rules/arquitetura.md`, ADR-0003). Para o resto,
nenhum código no servidor enquanto uma tabela, uma view ou uma função SQL resolverem. Se um dia precisar, é uma Edge
Function do Supabase, que roda em Deno e não em Node, e a decisão vira ADR.
