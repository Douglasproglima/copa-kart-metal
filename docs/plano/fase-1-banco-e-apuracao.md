# Fase 1: o banco, a apuração e a produção

Meta: 30/12/2026. A fase fecha com o banco de produção no ar, com o esquema do ADR-0001, o keep-alive rodando e a
apuração do ADR-0008 pronta em `packages/shared`, com testes. O app ainda não lê o banco: isso é a Fase 2.

Começa depois da T0.1 e da T0.2 mergeadas, porque usa os scripts `db:*`, o Vitest e o teste genérico de RLS.

## Ordem e paralelo

```text
T1.1 (banco) ──── T1.3 (produção) ──┬── T1.4 (keep-alive)
                                    └── T1.5 (README do admin)
T1.0 (lint) ── T1.2 (apuração) ──────────────────────────────
```

- A T1.0 vem antes da T1.2 e de toda a Fase 2, para o primeiro código de domínio e de tela já nascer dentro da
  arquitetura. Ela anda junto com a T1.1, que não toca nenhum arquivo dela.
- A T1.1 e a T1.2 não tocam nenhum arquivo em comum e podem andar em duas sessões de Desenvolvedor. A T1.2 não depende
  dos tipos gerados: ela tem os próprios tipos de entrada, e quem converte a linha do banco nesses tipos é o serviço do
  app, na Fase 2.
- A T1.3 espera a T1.1 e a T0.5 mergeadas. O banco de produção só muda na release `v0.2.0`, no fim da fase (DD-045).
- A T1.4 entra logo depois da T1.3, para o projeto não pausar.
- Só a T1.0 mexe no `package.json` e no `package-lock.json`. Se outra precisar, ela diz na PR e avisa a outra sessão.

## T1.0 · chore: as regras de arquitetura no lint e na cobertura

Toca: `eslint.config.js`, `packages/shared/package.json`, `packages/shared/vitest.config.ts`, `package.json` e
`package-lock.json` (só o `@vitest/coverage-v8`).

A regra é a do `.claude/rules/arquitetura.md`, e o porquê está no ADR-0010. As pastas ainda não existem: o lint vale
para elas desde já.

No `eslint.config.js`, por pasta, com o `no-restricted-imports` e o `no-restricted-syntax` do próprio ESLint, sem
pacote novo:

- `packages/shared/src/**`: não importa `@angular/*`, `rxjs`, nada de `apps/` nem o `database.types`. Não usa
  `Date.now()`, `new Date()` sem argumento nem `Math.random()`. O próprio `database.types.ts` fica fora da regra.
- `apps/web/src/app/ui/**`: não importa `data/`, `state/`, `features/`, `layout/` nem o `HttpClient`.
- `apps/web/src/app/features/**` e `apps/web/src/app/layout/**`: não importam `data/` nem o `HttpClient`.
- `apps/web/src/app/state/**`: não importa `features/`, `layout/` nem `ui/`.
- Fora de `apps/web/src/app/data/**`: ninguém importa o `database.types` nem o `environment` com a URL do Supabase.
  Para o lint enxergar quem usa o `database.types`, ele se importa pelo próprio caminho, e não pelo `index.ts` do
  pacote.
- Em todo `.ts`: `complexity` até 10, `max-depth` até 3 e `max-params` até 3.

A cobertura: o `npm test` do `packages/shared` roda com o `@vitest/coverage-v8` e falha abaixo de 100% de ramos
(DD-038). O `database.types.ts` e o `index.ts` ficam fora da conta. Sem exceção por arquivo nem por linha.

Pronto quando:

- Cada regra do lint tem o vermelho na PR. Um arquivo de sonda na pasta proibida, fora do commit, faz o
  `npm run lint` falhar com a mensagem da regra. Sem a sonda, o lint passa. A PR traz as duas saídas de cada regra.
- O vermelho da cobertura: uma função com um `if` sem teste em `packages/shared`, fora do commit, faz o `npm test`
  falhar. A PR traz a saída.
- `npm run lint`, `npm test` e `npm run build` limpos no esqueleto da Fase 0.
- `npm audit` limpo, e a PR diz o pacote novo, a licença e o motivo (`.claude/rules/dependencias.md`).

## T1.1 · feat(db): o esquema com campeonatos

Toca: `supabase/migrations/**`, `supabase/seed.sql`, `supabase/tests/**`, `packages/shared/src/database.types.ts`.

O esquema é o do ADR-0001, numa migration criada com `npx supabase migration new`:

- as tabelas `championships`, `drivers`, `stages` e `race_results`, com as constraints e os índices do ADR;
- RLS ligada e uma política de leitura por tabela, sem filtro;
- o trigger de `updated_at`, com `set search_path = ''`;
- o bucket `driver-photos`, público, só imagem, com limite de tamanho por arquivo, e sem política de escrita.

O seed tem dois campeonatos fictícios, com N e M diferentes, para provar que nada está fixo. Nenhum nome de amigo de
verdade.

| Campeonato | Pilotos | Etapas | O que precisa ter |
|---|---|---|---|
| Passado, `is_current` falso | 12 | 4, todas concluídas, sem Final | Dois pilotos empatados em tudo e sem `draw_order` |
| Atual, `is_current` verdadeiro | 30 | 7, com os pesos de 2027 e a 7 como Final | 3 concluídas, 1 cancelada, 3 futuras, uma delas sem data. Pelo menos um piloto que faltou a uma etapa, uma pole de quem não completou e o `kart_number` vazio em alguma linha |

Os testes pgTAP, além do teste genérico da T0.2:

- O `anon` lê as quatro tabelas.
- O `anon` não consegue `insert`, `update` nem `delete` em nenhuma delas, nem enviar arquivo ao bucket.
- Dois campeonatos atuais falham.
- Duas Finais no mesmo campeonato falham. Uma Final em cada campeonato passa.
- Um resultado com o piloto de um campeonato e a etapa de outro falha.
- O peso 0,0 e o 5,1 falham. O 2,3 passa.
- Posição repetida na etapa, duas poles, duas voltas mais rápidas, volta mais rápida sem completar e posição sem
  completar falham.
- O mesmo `kart_number` duas vezes na etapa falha. Dois vazios passam.
- O mesmo `draw_order` duas vezes no campeonato falha. Dois vazios passam.
- Apagar um campeonato que tem etapas falha.

A hora da etapa (ADR-0001): no Studio local, digitar `2027-01-16 18:00` sem fuso e `2027-01-16 18:00-03` com fuso em
duas etapas. Ler as duas pela API REST e anotar na PR o que voltou. A T1.5 usa essa medida.

Pronto quando:

- `npm run db:reset` e `npm run db:test` passam. A PR traz a saída, com o número de testes.
- Cada teste de constraint foi visto falhar antes de a constraint existir. A PR mostra o vermelho de pelo menos três
  deles e o verde.
- `npm run db:types` não deixa diferença depois do commit.
- O `curl` com a chave publicável local lista o campeonato atual, e um `POST` na mesma tabela é recusado. A PR traz os
  dois.
- A PR traz a medida da hora com e sem fuso.

## T1.2 · feat(shared): a apuração

Toca: `packages/shared/src/scoring/**` e o `index.ts` de `packages/shared`, se ele exportar o módulo.

As camadas, a direção das dependências e o que testar estão no `.claude/rules/arquitetura.md`. A
apuração é domínio: não lê o relógio, não sorteia e não importa nada do app nem do banco.

A regra é a do ADR-0008, com a conta do ADR-0003, em funções puras com nomes em inglês. Os nomes abaixo são sugestão:

- `basePoints(position)` e `stagePoints(weightTenths, position)`.
- Um arquivo só de constantes: a base do 1º ao 5º, os dois bônus, a quantidade de etapas descartadas e o mínimo de
  etapas concluídas para o descarte valer.
- `computeStandings(input)`: recebe as etapas do campeonato (número, situação, peso em décimos, se é Final), os pilotos
  (id, apelido, `draw_order`) e os resultados. Devolve a classificação com:
  - posição, com empate quando o sorteio não decide;
  - total com descarte e total bruto;
  - pontos por etapa e qual foi descartada;
  - se o descarte está ativo.
- Uma forma de calcular a classificação só até uma etapa. A Fase 2 usa isso na seta de subida e descida, que compara com
  a classificação depois da etapa concluída anterior.

Os testes:

- A base: 1º = 35, 5º = 26, 6º = 25, 30º = 1, 31º = 1 e 35º = 1.
- A conta para todo peso de 0,1 a 5,0 e toda base de 1 a 35, contra a conta exata com inteiros.
- 2,3 × 25 = 58, num teste com esse nome.
- Peso 0,4: o 30º faz 1, e não 0, porque o mínimo de 1 vale depois do peso (DD-050).
- A tabela de 2027 do ADR-0008 inteira, copiada para o teste como dado.
- O exemplo do regulamento: A = 244 e 215, B = 248 e 232, com a Etapa 5 descartada para o A no empate com a 6.
- Quem não completou faz 0. A pole sem completar soma 2. A volta mais rápida sem completar não soma.
- O domínio não escolhe o dono da volta mais rápida: ele soma o +2 de quem tem a marca. Quem pula o NC e o convidado é
  o admin, porque o banco não guarda o tempo de volta (DD-040 e DD-042). O teste "a volta mais rápida sem completar não
  soma" já cobre o ramo do domínio.
- O DC, lançado no último lugar com `completed = true`, faz os pontos dessa posição (DD-035).
- Etapa futura e etapa cancelada não entram, mesmo com resultado lançado.
- Descarte:
  - com 1 etapa concluída, não vale;
  - com 2, sai a de menor total, com o bônus junto;
  - a Final nunca sai;
  - a etapa cancelada não conta para o mínimo;
  - a ausência é a primeira a sair.
- O piloto que saiu continua na classificação e faz 0 nas etapas seguintes.
- Um teste para cada critério de desempate, decidindo sozinho.
- O critério da Final é pulado num campeonato sem Final.
- Um empate de três pilotos em que o critério 4 separa um e os outros dois voltam uma etapa.
- O empate sem `draw_order` deixa os pilotos na mesma posição, e a posição seguinte pula. Com `draw_order` nos dois, o
  menor fica na frente.
- Um campeonato com 35 pilotos, um com 4 etapas e Final, e um sem Final.
- A classificação até uma etapa ignora as etapas de número maior.

Pronto quando:

- `npm test` passa, e a PR traz a saída com o número de testes de `packages/shared`.
- A cobertura de linhas e de ramos de `packages/shared/src/scoring/` é 100%. A PR traz o relatório.
- Os testes do exemplo do regulamento e do 2,3 × 25 foram vistos falhar antes da implementação. A PR mostra o vermelho e
  o verde.
- Nenhum número da regra aparece fora do arquivo de constantes. A PR mostra o `grep` que confere isso.

## T1.3 · chore(ci): o job `migrations` e o banco de produção

Quem faz: o DevOps (`DEVOPS-KART-METAL`, DD-039).

Toca: `.github/workflows/deploy.yml` (o job `migrations`).

O desenho está no `docs/plano/deploy.md` e no ADR-0011. O esquema da T1.1 chega à produção pela release `v0.2.0`, no
fim desta fase (DD-045), e não por um `db push` à mão.

- O job `migrations` entra entre o `build` e o `pages`. Ele só roda quando o push traz migration nova, e espera a
  aprovação do dono no Environment `supabase-production` (DD-043).
- Antes do push: a lista do que já está lá, o `--dry-run`, o `db diff` contra a produção e a trava de migration
  destrutiva.
- O CLI usa `--remote` com a URL do Session pooler, que é o único secret. Sem token de acesso da conta.

Fora do código, antes da release:

- o dono cria o projeto no supabase.com, na região mais perto de São Paulo, se ainda não criou. O projeto criado em
  19/12/2026 pode estar pausado, porque o plano grátis pausa depois de 1 semana sem requisição (A-012). O dono confere
  no painel e restaura, se precisar, antes da release;
- o dono cria o Environment `supabase-production` e o secret `SUPABASE_DB_URL` nele. O DevOps nunca vê a senha;
- o dono desconecta a integração nativa do Supabase com o GitHub (DD-044);
- o seed não vai para a produção. O campeonato de verdade é lançado pelo admin, na Fase 3.

Pronto quando, depois do merge da release `v0.2.0` na `main` e dos hotfixes do job (#55 e #57, ADR-0011):

- A rodada do `deploy.yml` mostra a lista, o `--dry-run`, o `db diff` vazio e o push, com a aprovação do dono no
  Environment. O relatório ao Orquestrador traz o link.
- Com a chave publicável de produção, o `GET` de `championships` responde 200 com uma lista vazia, e o `POST` é
  recusado.
- O bucket `driver-photos` existe e é público.
- A URL do projeto e a chave publicável foram passadas ao Orquestrador para a T1.4 e para a T2.1. A chave secreta não
  saiu do painel.

## T1.4 · chore(ci): o keep-alive

Quem faz: o DevOps (`DEVOPS-KART-METAL`, DD-039).

Toca: `.github/workflows/keep-alive.yml`.

O plano grátis pausa o projeto depois de dias sem requisição. Um workflow agendado faz uma leitura de tempos em tempos.

- `schedule` duas vezes por dia, fora da hora cheia (DD-046), como está no `docs/plano/deploy.md`. Também
  `workflow_dispatch`, para rodar à mão.
- Um `curl` em `GET /rest/v1/championships?select=id&limit=1`, com a chave publicável no cabeçalho `apikey`. O job falha
  se a resposta não for 200.
- A URL e a chave publicável vêm de variáveis do repositório (`vars`), não de secrets, porque são públicas por desenho.
  O Orquestrador cria as duas.
- `permissions: {}`, a action fixada por SHA, sem comentário no YAML.

Um risco a vigiar: o GitHub desliga workflow agendado em repositório público depois de 60 dias sem atividade no
repositório. Na temporada, as atualizações semanais que refazem as PRs do Dependabot (DD-049) devem manter a
atividade. A PR confere isso na documentação do GitHub e diz o que encontrou.

Pronto quando:

- A rodada manual pelo `workflow_dispatch` fica verde. A PR traz o link.
- Com a chave errada numa rodada de prova, o job fica vermelho. A PR traz o link.
- A primeira rodada agendada aparece verde. O Orquestrador confere e avisa.

## T1.5 · docs: o README da Fase 1, com o guia do admin

Toca: `README.md`, `docs/images/**`.

O README ganha a seção do admin, escrita para quem lança os dados pelo Table Editor:

- criar o campeonato e marcar o atual, desmarcando o anterior;
- cadastrar os pilotos com o apelido, e a foto só com o ok da pessoa;
- cadastrar as etapas com o número, o peso, a Final e a data com o fuso (`2027-01-16 18:00-03`), com a medida da T1.1;
- lançar o resultado de uma etapa: uma linha por piloto do campeonato, as posições reordenadas se alguém de fora correu,
  a pole e a volta mais rápida;
- de onde vem cada dado, no resultado oficial do kartódromo (o PDF ou o site):
  - a posição é a da folha, que já segue a ordem de chegada com as penalidades aplicadas;
  - NC (não classificado) e EX (excluído) são "não completou": sem posição, e 0 ponto de posição;
  - DC (desclassificado) segue a folha: entra no último lugar entre os pilotos da Copa, com `completed = true`, e faz
    os pontos dessa posição, no mínimo 1 (DD-035);
  - a volta mais rápida é a melhor volta entre os pilotos da Copa que completaram. O banco guarda só a marca de quem
    leva o bônus, não o tempo de cada volta: quem escolhe o dono do +2 é o admin, olhando a coluna da melhor volta na
    primeira página do PDF. Pular quem é convidado de fora (DD-040) e quem não completou, NC ou EX (DD-042), e marcar o
    primeiro piloto da Copa que sobrar;
  - a pole não está no resultado da corrida: ela vem da tomada de tempo antes dela (DD-033), e é do melhor piloto da
    Copa nessa sessão, mesmo que um convidado tenha feito a melhor volta (DD-040);
- marcar a etapa como `finished` só depois de lançar todas as linhas;
- cancelar uma etapa;
- registrar o sorteio no `draw_order` quando o app mostrar o selo "empate";
- o que fazer quando o projeto pausar: reativar no painel.

Esta fase traz só o passo a passo no Table Editor. O tempo entre lançar e ver no celular é medido na Fase 2, quando o
app lê o banco.

Pronto quando:

- Seguindo só o README, o Orquestrador cadastra no Supabase local um campeonato com 3 pilotos e 2 etapas, lança uma
  etapa e marca como `finished`, sem perguntar nada. Ele relata cada passo que travou.
- Os prints do Table Editor estão em `docs/images/` sem dado de produção e sem nome de amigo.
- O README não tem travessão nem promessa do que ainda não existe.

## Ações fora do código

- **Dono:** criar o projeto de produção, se ainda não criou na Fase 0, criar o Environment `supabase-production` com o
  secret `SUPABASE_DB_URL`, desconectar a integração nativa (DD-044), dar o ok da release `v0.2.0` na conversa e aprovar
  o job `migrations` no Environment.
- **Orquestrador:** criar as variáveis do repositório da T1.4 e conferir a primeira rodada agendada.

## O que não entra nesta fase

- O app lendo o banco, o `dataGroup` do service worker e a configuração do Supabase no app: T2.1.
- O lançamento do campeonato de 2027 de verdade: Fase 3.
- Bônus e descarte por campeonato: ficam no código (ADR-0003).

## A fase fecha quando

- As cinco tarefas estão mergeadas na `develop`, cada uma com o próprio "Pronto quando" conferido pelo Orquestrador.
- O banco de produção tem o esquema e responde à leitura anônima, e a primeira rodada agendada do keep-alive está verde.
- A release `v0.2.0` está na `main`, com o ok do dono (DD-045). O esquema chega à produção pelo `deploy.yml`, depois
  dos hotfixes do job (#55 e #57), e o "Pronto quando" da T1.3 está conferido. A tag e o GitHub Release são da
  `v0.2.1`. Para o piloto, o app publicado não muda.
