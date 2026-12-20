# ADR-0002: A API só lê, e o admin lança tudo pelo painel do Supabase

- Estado: aceito
- Data: 2026-12-19

## Contexto

Quase todo acesso é leitura. Quem escreve é um admin, poucas vezes no ano. Uma tela de edição no app pediria login,
formulários e testes que não se pagam. Tudo o que a chave publicável lê é público na internet.

O rascunho deste ADR, na pasta de planejamento do dono, filtrava os pilotos ativos na política de leitura. O dono
decidiu em 19/12/2026 que o piloto que sai continua na classificação, e o filtro saiu.

## Decisão

- Sem login no app e sem tela de edição. O admin lança os dados no Table Editor do Supabase.
- RLS ligada em toda tabela, na mesma migration que a cria, só com política de leitura para `anon` e `authenticated`,
  sem filtro. Nenhuma política de `insert`, `update` ou `delete`. Nenhuma função `security definer`.
- O bucket de fotos é público para ler e não tem política de escrita (ADR-0001).
- Dado mínimo: apelido, primeiro nome (DD-067), número do kart, posições e foto opcional com o ok da pessoa. Nunca
  e-mail, telefone ou documento. O seed usa nomes fictícios, porque o repositório é público.
- Os três testes pgTAP do `.claude/rules/supabase.md` existem desde a primeira tabela.

## Alternativas descartadas

- **Rota `/admin` com login**: fica para depois, se lançar pelo celular na pista fizer falta. Nesse dia, um ADR novo.

## Consequências

- O painel entra com um papel que ignora a RLS. Por isso as regras de integridade do ADR-0001 têm de estar em
  constraints.
- Uma coluna renomeada muda o lugar onde o admin lança o dado. A PR avisa o dono.
