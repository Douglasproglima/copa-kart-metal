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
- `supabase/seed.sql` tem pilotos e etapas fictícios. Nome de amigo de verdade não entra no repositório, porque ele é
  público.

## RLS: a única porta

- **Toda tabela do schema `public` nasce com RLS ligada, na mesma migration que a cria.**
- Política só de leitura, para `anon` e `authenticated`. Nenhuma política de `insert`, `update` ou `delete`. O admin escreve
  pelo painel, que entra com um papel que ignora a RLS.
- **View criada com `security_invoker = true`.** Sem isso, a view roda com o dono dela e passa por cima da RLS das tabelas
  que lê.
- Função com `security definer` só com motivo escrito no ADR.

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
| Senha do banco e token de acesso do CLI | Só na máquina do dono ou em secret do GitHub, se um dia o CI precisar |

- `.env` e `.env.*` ficam no `.gitignore`, e o `.claude/settings.json` nega a leitura deles.
- Chave vazada se troca no painel na hora. Apagar o commit não basta.

## O dado é público

Tudo o que a chave publicável lê, qualquer pessoa na internet lê. Guardar o mínimo: apelido ou nome curto, número do kart,
tempos, posições e pontos. Foto só com o ok da pessoa. Nunca telefone, e-mail ou documento.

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

- Aplicar migration no projeto de produção (`npx supabase db push`) só com o dono confirmando na conversa. Antes,
  `npx supabase db diff --linked` para ver se alguém mexeu no esquema pelo painel.
- Migration que apaga coluna ou tabela leva um `npx supabase db dump --data-only` guardado fora do repositório antes de
  rodar. O plano grátis não tem restauração para um ponto no tempo.
- `npx supabase db reset --linked` apaga o banco de produção. Está negado no `.claude/settings.json` e não se contorna.
- O plano grátis pausa o projeto depois de dias sem nenhuma requisição (conferir o prazo no plano vigente). Um workflow
  de keep-alive faz uma leitura de tempos em tempos para isso não acontecer (ADR-0005). Se pausar mesmo assim, o dono
  reativa no painel, e o app mostra o cache enquanto isso.

## Código no servidor

A conta da pontuação nunca vai para o banco: ela é do domínio (`.claude/rules/arquitetura.md`, ADR-0003). Para o resto,
nenhum código no servidor enquanto uma tabela, uma view ou uma função SQL resolverem. Se um dia precisar, é uma Edge
Function do Supabase, que roda em Deno e não em Node, e a decisão vira ADR.
