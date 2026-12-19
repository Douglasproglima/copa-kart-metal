# ADR-0010: O app em quatro camadas, com a direção das dependências imposta pelo lint

- Estado: aceito
- Data: 2026-12-19

## Contexto

O dono pediu, em 19/12/2026 (DD-037): "apesar de ser um projeto simples e para amigos, não quero deixar a engenharia e
arquitetura de software de lado". Ele quer Clean Code, SOLID, DRY, KISS, YAGNI, unitário que entrega valor e E2E, sem
overengineering.

O tamanho do problema:

- quatro telas, que só leem;
- quatro tabelas (ADR-0001), lidas por `GET` no PostgREST;
- uma regra de pontuação com peso, bônus, descarte, desempate e sorteio (ADR-0008). É a parte difícil, e um erro nela
  muda a classificação de alguém.

Até aqui, o código tinha só o esqueleto da Fase 0. As regras diziam onde mora a apuração (ADR-0003) e que componente não
chama o Supabase. Não diziam como as pastas se ligam nem o que testar em cada uma. Sem isso, a T1.2 e a T2.1 começariam
cada uma com a sua ideia.

## Decisão

- **Quatro camadas e o domínio à parte**, com as pastas do `.claude/rules/arquitetura.md`:
  - o domínio, em `packages/shared`, puro;
  - os dados, um serviço por recurso;
  - o estado, uma store do campeonato atual;
  - as telas e a UI de apresentação.
- **A direção das dependências é uma só**: telas → estado → dados → domínio, e telas → UI → domínio.
  - O domínio não importa nada do app nem do framework.
  - Não lê o relógio: o `now` entra por parâmetro.
  - Só a camada de dados conhece o banco.
- **O lint impõe a direção**, com o `no-restricted-imports` e o `no-restricted-syntax` do próprio ESLint, por pasta. Não
  entra pacote novo. A tarefa T1.0 escreve as regras e prova o vermelho de cada uma.
- **Testes por valor**:
  - o domínio cobre toda regra do regulamento, com 100% de ramos em `packages/shared` (DD-038);
  - os serviços e a store, com o `HttpTestingController`;
  - as telas, nos três estados;
  - o E2E, por tela.
  - O que não se testa está escrito na regra.
- **O que não se cria está escrito**, para ninguém criar depois sem um ADR novo:
  - interface com uma implementação só;
  - camada de use case;
  - biblioteca de estado;
  - o cliente do Supabase;
  - DTO por camada;
  - classe base;
  - código no servidor.
- O pedido do dono e as camadas ficam no `.claude/rules/arquitetura.md`, que toda sessão do Claude Code carrega sozinha.
  O `AGENTS.md` aponta para ela e para este ADR, para outra IA achar.

## Alternativas descartadas

- **Sem camadas, com o componente chamando o `HttpClient` e calculando.**
  - É o mais curto no primeiro dia.
  - A Classificação, o Início e a tela Regras precisam da mesma conta e do mesmo dado, e cada tela faria a sua cópia.
  - A regra só seria testada pelo E2E, que é lento e não aponta qual critério de desempate errou.
- **Clean Architecture completa**, com use cases, interfaces de repositório e DTO em cada fronteira.
  - Cada leitura passaria por quatro arquivos.
  - Nenhuma segunda implementação está prevista: o banco é o Supabase, e a API só lê (ADR-0002).
  - O teste já troca o HTTP pelo `HttpTestingController`, sem interface.
  - É a abstração sem uso que o dono pediu para evitar.
- **NgRx ou outra biblioteca de estado.** O app carrega um campeonato e não escreve nada. Actions, reducers e effects
  dariam três arquivos por leitura, para o que um `signal` e um `computed` fazem.
- **O cliente `@supabase/supabase-js`.** Traz autenticação, realtime e storage que o app não usa, e pesa no orçamento do
  build. O `HttpClient` faz os `GET` e tem o `HttpTestingController` no teste.
- **A conta no banco**, numa view ou função SQL. Já foi descartada no ADR-0003: o app calcula sem internet, a partir do
  cache.
- **Uma tela que monta o próprio estado, sem store.** As quatro telas e o cabeçalho ("Após a Etapa 3") usam o mesmo
  campeonato. Com o estado em cada tela, cada troca de aba refaria as quatro leituras. Com uma store, a leitura sai uma
  vez.
- **O `eslint-plugin-boundaries` ou o Nx** para impor as camadas. Seria um pacote novo para o que o
  `no-restricted-imports` já faz com meia dúzia de padrões de caminho.
- **Cobertura mínima no app inteiro.** No componente, um percentual premia o teste que renderiza sem conferir nada. O
  limite fica só no domínio, onde cada ramo é uma regra do regulamento (DD-038).
- **Uma pasta `.claude/architecture/`.** O Claude Code carrega sozinho o `CLAUDE.md` e o `.claude/rules/`. Uma pasta
  fora disso só seria lida quando alguém apontasse para ela.

## Consequências

- Uma regra do regulamento que muda, muda num arquivo de `packages/shared`, e o teste dela diz qual caso mudou.
- A tela fica fina: ela escolhe o estado e passa o dado. O que pode quebrar nela é o visual, e o E2E e o axe pegam isso.
- A store é a única que lê o banco. Se o formato da resposta mudar, mudam um serviço e o `version` do `dataGroup`.
- O lint barra a importação errada antes da revisão. O que ele não vê fica para a revisão: a abstração sem uso, a regra
  no componente e o número mágico. O agente `revisor-de-codigo` e a skill `auditar-pr` procuram os dois desvios.
- O 100% de ramos pede o `@vitest/coverage-v8` (MIT) como devDependency. Um ramo defensivo que nenhum teste alcança
  vira sinal de código a mais: sai o ramo, não entra uma exceção na cobertura.
- Vigiar: a store crescendo com regra que é do domínio. Regra que não depende de Angular desce para o `packages/shared`.
