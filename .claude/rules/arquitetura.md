# Arquitetura: camadas, dependências e o que testar

Vale para todo código de `apps/web` e `packages/shared`. O porquê e as alternativas descartadas estão no ADR-0010. O
pedido do dono (DD-037): Clean Code, SOLID, DRY, KISS, YAGNI, teste que entrega valor e E2E, sem overengineering.

## As camadas

| Camada | Pasta | O que tem | Importa |
|---|---|---|---|
| Domínio | `packages/shared/src/<assunto>/`, como `scoring/`, `stages/` e `format/` | Tipos e funções puras: pontos, peso, bônus, descarte, desempate, variação ▲▼, próxima etapa, formato pt-BR | Só o próprio domínio |
| Contrato do banco | `packages/shared/src/database.types.ts` | Os tipos gerados pelo `npm run db:types` | Nada |
| Dados | `apps/web/src/app/data/` | Um serviço por recurso. É o único lugar que conhece a URL do PostgREST, o `apikey` e o formato da linha. Converte a linha no tipo do domínio, e o peso em décimos | Domínio, contrato do banco, Angular |
| Estado | `apps/web/src/app/state/` | Uma store só, a do campeonato atual: um serviço Angular com `signal` e `computed`, sem biblioteca de estado nem pacote novo. Carrega uma vez para as quatro telas e expõe carregando, dado com a hora, e erro. Chama o domínio em `computed` | Dados, domínio |
| Telas | `apps/web/src/app/features/<tela>/` e `apps/web/src/app/layout/` | O componente da rota e o casco: leem a store, escolhem o estado a mostrar e passam o dado para a UI | Estado, UI, domínio |
| UI | `apps/web/src/app/ui/<componente>/` | Os `ckm-*`, só com `input()` e `output()`. Sem serviço injetado, sem regra | Domínio, só tipos e formato |

A direção é uma só: telas → estado → dados → domínio, e telas → UI → domínio. Nada aponta de volta.

- O domínio não importa Angular, RxJS, `HttpClient` nem o `database.types.ts`. Não lê o relógio nem sorteia: o `now`
  entra por parâmetro, e `Date.now()`, `new Date()` sem argumento e `Math.random()` ficam fora dele.
- Só `data/` importa o `database.types.ts` e o `environment` com a URL do Supabase.
- A UI nunca importa `data/` nem `state/`. A tela nunca importa `data/`: passa pela store.
- Quem garante a direção é o `npm run lint` (T1.0). A revisão confere o que o lint não vê.

## O que não se cria

Cada item já foi pesado no ADR-0010. Para entrar, precisa de um ADR novo.

- Interface de repositório ou de serviço com uma implementação só. O `HttpTestingController` já troca o HTTP no teste.
- Camada de use case, facade ou "application service". A store e o domínio já fazem esse papel.
- NgRx ou outra biblioteca de estado. Signals bastam para um campeonato carregado uma vez.
- O cliente `@supabase/supabase-js`. O app só faz `GET`, e o `HttpClient` faz.
- DTO por camada, mapper genérico, pasta `models/` separada do assunto, classe base (`BaseService<T>`).
- Código no servidor: Edge Function, trigger ou view com a conta. A conta mora no domínio (ADR-0003). View só se
  simplificar uma leitura real do app, com `security_invoker = true`.

O desvio contrário também é defeito: regra de pontuação no componente, `HttpClient` na tela, coluna do banco no
template.

## Os princípios, com um exemplo daqui

- **Clean Code.**
  - Nome que diz a intenção: `discardedStageNumber`, não `d`.
  - Função curta, que faz uma coisa. Retorno cedo no lugar de `if` aninhado.
  - Sem comentário (regra de ouro do `CLAUDE.md`).
  - Sem número mágico: a base de pontos e os bônus num arquivo de constantes (ADR-0003).
  - Sem flag booleana que muda o que a função faz. `standingsUpTo(stageNumber)` e `computeStandings()` são duas
    funções, e não `computeStandings(onlyFinished: boolean)`.
  - Dado `readonly`. A função devolve um valor novo e não muda o argumento.
- **S, responsabilidade única.** Um serviço por recurso e uma tela por rota. O `computeStandings` não formata texto: o
  "Peso 1,2x" é do `format/`.
- **O, aberto e fechado.** Os critérios de desempate são uma lista em ordem, cada um uma função. Um critério novo entra
  na lista sem mexer nos outros.
- **L, substituição.** Sem herança entre componentes e serviços, ele quase não aparece. Composição no lugar de herança.
- **I, interface enxuta.** O componente recebe só o que mostra: o `ckm-ranking-row` recebe a linha, não a classificação.
- **D, inversão de dependência.** A tela recebe a store por `inject()`, e o domínio recebe os dados e o relógio por
  parâmetro. Sem interface para inverter o que tem uma implementação só.
- **DRY.** É sobre conhecimento, não sobre texto parecido.
  - A conta dos pontos existe num lugar só, e a Classificação, a tela Regras e os testes a chamam. A cor existe só no
    `tokens.css`.
  - Dois trechos iguais que mudam por motivos diferentes ficam separados.
  - Abstração só na terceira repetição real.
- **KISS.** O que um colega lê de uma vez: um `computed` antes de um `effect`, um `@if` antes de uma diretiva nova.
- **YAGNI.** Só o que o prompt e as DD pedem. Ideia para depois vira item do `docs/ROADMAP.md`, não código.

## Testes que entregam valor

As ferramentas e os comandos estão no `.claude/rules/testes.md`. Aqui fica o que testar.

| Camada | O que testar | Como |
|---|---|---|
| Domínio | Toda regra do regulamento, com os casos de borda decididos: 2,3 × 25 = 58, empate, sorteio, DC, etapa cancelada, campeonato sem Final, descarte com 2 etapas | Vitest, com tabela de casos e o nome do teste dizendo a regra. 100% de ramos em `packages/shared` (DD-038) |
| Dados | O pedido (URL, filtro, `apikey`), a conversão da linha no tipo do domínio, o erro e o projeto pausado | `HttpTestingController` |
| Estado | Os três estados e a hora do dado | `HttpTestingController`, com o domínio de verdade |
| Telas e UI | O que o piloto vê nos três estados: carregando, com dado e erro | `TestBed`, buscando por texto e papel, nunca por classe CSS |
| Ponta a ponta | Por tela: o caminho feliz com o seed, o offline, o axe e os 320 px | Playwright, nos projetos `android` e `iphone` |

Não se escreve:

- teste de getter, de construtor ou de constante;
- teste do próprio Angular, como "o `signal` atualiza";
- snapshot de HTML;
- mock do domínio: ele é puro e entra de verdade no teste da tela;
- E2E que repete um caso do domínio. O E2E prova que as camadas se ligam. A regra, quem prova é o unitário.

Teste bom quebra quando a regra quebra, e só aí. Teste que quebra a cada refatoração está preso à implementação.

## Na revisão

- A dependência na direção errada falha no `npm run lint`. Se não falhar, a regra do lint tem furo.
- Quem revisa procura os dois desvios:
  - a abstração sem uso: interface com uma implementação, camada que só repassa, parâmetro que ninguém passa;
  - o atalho: regra na tela, HTTP fora de `data/`, número mágico.
