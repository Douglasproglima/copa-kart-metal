# Fase 3: a primeira etapa de verdade

Meta: sábado, 16/01/2027, às 18:00 (horário de São Paulo), a Etapa 1 da Copa Kart Metal 2027 (DD-024). A fase fecha
quando o resultado da Etapa 1 está no app de produção, conferido contra a conta à mão, sem nenhum piloto com ponto
diferente.

Começa com a release `v1.0.0` na `main` (Fase 2), prevista para 08/01/2027. O dia 16/01 não depende do app: se ele não
estiver pronto, vale o plano B, no fim deste arquivo.

Em 20/12/2026, a `v1.0.0` já saiu (#109), e a produção está na `v1.2.0` (#191). A T3.1 e a T3.2 estão feitas, a
T3.2 com a ressalva do fim da seção dela. A próxima é a T3.3.

Quase tudo aqui é trabalho fora do código, do dono e do Orquestrador. A única mudança de código prevista é um hotfix, se
a etapa de verdade mostrar um defeito.

## Ordem e datas

```text
v1.0.0 (08/01) ──┬── T3.1 cadastro (até 11/01) ── T3.3 divulgação (12/01 a 14/01) ──┐
                 └── T3.2 ensaio (até 13/01) ─────────────────────────────────────────┤
                                                                                      │
T3.4 o dia (16/01) ── T3.5 conferência (16/01) ── T3.6 depois (17/01 a 23/01) ◀───────┘
```

- No domingo, 10/01/2027, prazo do dono, o Orquestrador diz se a `v1.0.0` está publicada. Se não estiver, o dono decide
  ali se o dia 16/01 usa o plano B.
- A T3.1 e a T3.2 andam juntas: o ensaio é no banco local, e o cadastro, na produção.

## T3.1 · O cadastro de 2027 na produção

Quem faz: o dono, pelo Table Editor do projeto de produção, seguindo o guia do admin do README (T1.5). Até
segunda-feira, 11/01/2027.

- O campeonato de 2027, marcado como o atual.
- Os pilotos, com o apelido, o primeiro nome ou os dois, como diz o guia do admin do README (DD-067). Nunca o
  sobrenome. O primeiro nome só depois da release `v1.1.0`, que leva a coluna `first_name` para a produção. Foto só com
  o ok da pessoa. Nunca telefone, e-mail ou documento.
- As 7 etapas, com o número, o título, o local e o peso:

  | Etapa | Peso | Data |
  | :---: | :---: | --- |
  | 1 | 1,0 | 16/01/2027, 18:00 (digitar `2027-01-16 18:00-03`) |
  | 2 | 1,0 | a do calendário do dono, ou vazia ("Data a definir") |
  | 3 e 4 | 1,2 | idem |
  | 5 | 1,5 | idem |
  | 6 | 1,8 | idem |
  | 7, a Final (`is_final`) | 2,0 | idem |

  Os pesos são os que o dono usa em 2027 (ADR-0008). Todas as etapas ficam `upcoming`.
- O seed fictício não vai para a produção.

Pronto quando: o Orquestrador abre o app publicado no celular, e a tela Início mostra a Etapa 1 com "Peso 1,0x" e a
contagem até 16/01/2027, 18:00. A tela Etapas mostra as 7 etapas, com a 7 como Final. A tela Regras mostra uma coluna
por peso e uma linha por piloto. O relatório traz um print de cada.

## T3.2 · O ensaio, antes do dia

Quem faz: o dono, com o Orquestrador ao lado. Até quarta-feira, 13/01/2027.

O dono lança, no banco local, a folha de exemplo do Anexo A. Ela tem o formato do PDF oficial do kartódromo (A-009)
e só pilotos fictícios. O ensaio treina o guia do admin do README (T1.5) com os casos difíceis da folha: um
convidado de fora da Copa, um DC e um NC.

Antes, o Orquestrador prepara a máquina:

- o banco local de pé, com o seed. Se ele já está de pé, usa-se esse. O `npm run db:reset` só roda depois do aviso
  às sessões em tarefa (`.claude/rules/testes.md`);
- o app local, na `develop` atualizada: `npm ci` e `npm start -w apps/web`. O `ng serve` usa o `environment.ts`, que
  aponta para o banco local. O app abre em `http://localhost:4200/`, e o Studio em `http://127.0.0.1:15323`.

Os passos, cada um com o passo do guia que ele treina:

1. Criar o campeonato de ensaio e os 8 pilotos do Anexo A, com o apelido (guia, passos 1 e 2). O convidado não entra.
2. Criar duas etapas de peso 1,0 (guia, passo 3), as duas `upcoming`, com a data digitada com o `-03`:
   - a 1, com o título `Etapa 1`, numa data e hora que já passaram, como a corrida que acabou de terminar;
   - a 2, com o título `Etapa 2`, numa data depois do ensaio.

   A Etapa 2 deixa o app como no dia 16/01. Com uma etapa só, e ela concluída, o Início mostraria "Campeões do
   campeonato" e "O campeonato terminou" (DD-073).
3. Trocar o campeonato atual (guia, passo 1): primeiro o do seed vai para `FALSE`, depois o de ensaio para `TRUE`.
   Na ordem contrária, o banco recusa, porque só um campeonato fica marcado. Recarregar o app: o Início mostra a
   Etapa 1 com a contagem em 0 dias, 0 horas e 0 minutos. É o que o piloto vê entre a corrida e o lançamento.
4. Lançar na Etapa 1 uma linha por piloto da Copa (guia, passo 4): a posição renumerada sem o convidado, o DC no
   último lugar entre os que completaram, o NC sem posição, a pole da tomada de tempo e a volta mais rápida.
5. Marcar a Etapa 1 como `finished` (guia, passo 5). A cópia dos dados, que o guia pede no mesmo passo, não se
   gera no ensaio: ela vem da produção.
6. Recarregar o app e comparar com o Anexo A. A tela lê o banco uma vez, ao abrir.
7. No fim, o `npm run db:reset`, depois do mesmo aviso às sessões, para o banco local voltar ao seed.

O que o app tem de mostrar no passo 6:

- na Classificação, aba Geral, os pontos da coluna "Pontos esperados" do Anexo A, com "Volta mais rápida +2" no
  Piloto A e "Pole +2" no Piloto F;
- na aba Por etapa, a mesma ordem, e o Piloto G sem posição, com "Não terminou";
- no Início, o card "Pódio até agora", com "Depois da Etapa 1": o Piloto C no 1º, o Piloto A no 2º e o Piloto F no
  3º. O card da próxima etapa passa a ser a Etapa 2, com a contagem.

Pronto quando:

- os pontos do app batem com a coluna "Pontos esperados" do Anexo A, piloto por piloto, e o Início e a aba Por
  etapa mostram o que diz a lista acima;
- o dono mediu quanto tempo levou para lançar a folha;
- o relatório lista cada passo do guia que travou. O Orquestrador leva ao Desenvolvedor o que precisar mudar no README
  antes de 16/01.

Feita em 20/12/2026, com uma ressalva. Quem lançou foi o Orquestrador, e não o dono, a pedido dele, que estava fora
de casa.

- O lançamento foi pelo SQL, na ordem do roteiro. O app foi conferido no Chromium, em 390x844.
- Bateu tudo o que a lista acima pede: a contagem em 0/0/0 antes do lançamento, os pontos do Anexo A com os dois
  bônus, o Piloto G com "Não terminou", o pódio "Depois da Etapa 1" e a Etapa 2 como a próxima. A tela Etapas
  mostrou "Vencedor: Piloto C".
- O banco recusou o que o guia diz que ele recusa: o segundo campeonato atual, a volta mais rápida de quem não
  completou, a posição repetida, a segunda pole e a posição de quem não completou.
- O `npm start` estava quebrado no ng serve e foi corrigido na #195.
- A ressalva: ninguém usou o Studio. O tempo do dono e os passos do guia que travam não foram medidos. O guia do
  Studio continua treinado só pelos prints do README. Se o dono quiser, ele repete os passos 1 a 5 pelo Studio
  antes de 16/01.

## T3.3 · A divulgação

Quem faz: o dono, no grupo dos pilotos. Entre terça-feira, 12/01, e quinta-feira, 14/01/2027, depois da T3.1.

Texto proposto, que o dono ajusta ao jeito do grupo:

> A Copa Kart Metal 2027 tem app! Classificação, etapas e regras no celular:
> https://douglasproglima.github.io/copa-kart-metal/
>
> Para instalar no Android: abra o link no Chrome e toque no aviso de instalação, ou no menu do Chrome, em
> "Instalar app".
> No iPhone: abra no Safari, toque em Compartilhar e depois em "Adicionar à Tela de Início".
>
> As regras de pontuação estão na aba Regras. A primeira etapa é sábado, 16/01, às 18:00.

Pronto quando: a mensagem foi enviada, e o dono relata as dúvidas de instalação que apareceram.

## T3.4 · O dia da corrida, sábado, 16/01/2027

Quem faz: o dono lança, depois da corrida, mesmo quando corre (DD-041). O Orquestrador confere. Se o dono correr,
alguém de confiança anota a pole e guarda o PDF para ele.

| Horário | O que acontece | Quem |
|---|---|---|
| até 17:00 | Abrir o app no celular. A tela Início mostra a Etapa 1 com a contagem. Se der erro, ver "Se algo der errado" | dono |
| a confirmar, antes das 18:00 | Tomada de tempo. Anotar quem fez a pole (DD-033) | dono ou quem ele indicar |
| 18:00 | A corrida | |
| logo depois | O kartódromo manda o PDF oficial por WhatsApp. Guardar o PDF | dono |
| até 1 hora depois do PDF | Lançar o resultado no Table Editor da produção: uma linha por piloto, a pole e a volta mais rápida. Só no fim, marcar a etapa como `finished` | dono |
| depois do lançamento | Fazer a conta à mão (Anexo B) e conferir no app (T3.5) | dono e Orquestrador |
| depois da conferência | Gerar a cópia dos dados pelo celular: no repositório do site, Actions, Pages, Run workflow (DD-071) | dono |
| depois da conferência | Avisar no grupo que a classificação está no app | dono |

O tempo entre marcar a etapa como `finished` e ver a classificação no celular é o que a T2.7 mediu, e está no guia do
admin do README. Se passar muito disso, fechar e abrir o app.

Como ler o PDF (guia da T1.5, DD-033 e DD-035):

- a posição é a da folha, reordenada só entre os pilotos da Copa;
- NC e EX são "não completou": sem posição e sem volta mais rápida;
- DC entra no último lugar entre os pilotos da Copa, como quem completou, e faz os pontos dessa posição;
- a volta mais rápida é a melhor volta, na primeira página, entre os pilotos da Copa que completaram. Pular o convidado
  (DD-040) e quem é NC ou EX (DD-042). O banco não sabe os tempos: quem escolhe é o admin;
- a pole não está no PDF da corrida: vem da tomada de tempo, e é do melhor piloto da Copa nela (DD-040).

Pronto quando: a etapa está `finished` na produção, a cópia dos dados foi gerada depois do lançamento, e o aviso foi
dado no grupo.

## T3.5 · A conferência

Quem faz: o Orquestrador, com a conta à mão do dono.

- O dono preenche o Anexo B com a folha de verdade. Na Etapa 1, de peso 1,0, os pontos de cada piloto são a base da
  posição mais os bônus.
- O Orquestrador compara, piloto por piloto, a conta à mão com a aba Geral e com a aba Por etapa do app publicado.
- Uma diferença é defeito até prova em contrário. Ela vai para o `docs/plano/achados.md`, e o Orquestrador decide entre
  corrigir o lançamento (dado errado) e abrir um hotfix (conta errada).

Pronto quando: nenhum piloto tem ponto diferente entre a conta à mão e o app. O relatório traz o print da aba Geral.

## T3.6 · Depois da etapa

Do domingo, 17/01, ao sábado, 23/01/2027.

- O que a etapa de verdade mostrar entra no `docs/plano/achados.md`.
- Defeito no app publicado vira `hotfix/<nome>`, saindo da `main`, com o ok do dono (`.claude/rules/git-workflow.md`).
- O Planejador revê o guia do admin e este plano com o que o dia ensinou. A Etapa 2 segue o mesmo roteiro da T3.4.

## Se algo der errado no dia

| O que | O que fazer |
|---|---|
| O app mostra o aviso de que o servidor está dormindo | O projeto do Supabase pausou, mesmo com o keep-alive. O dono reativa no painel do Supabase e espera ele voltar. O app mostra a cópia dos dados enquanto isso, com a hora dela (ADR-0012) |
| O Table Editor recusa uma linha | É uma constraint do banco (ADR-0001): posição repetida, duas poles, volta mais rápida para quem não completou. Ler a mensagem, corrigir a linha e lançar de novo |
| O app mostra pontos diferentes da conta à mão | Não divulgar no grupo. Conferir o lançamento. Se o dado estiver certo, é defeito: vale o plano B até o hotfix |
| O PDF não chegou | Usar o resultado do site do kartódromo, onde a corrida sai como "COPA KART METAL - 2027" (DD-028) |

## O plano B: a classificação à mão

O dia 16/01 não depende do app. Se a `v1.0.0` não estiver publicada em 10/01, ou se o app falhar no dia, a classificação
sai à mão.

1. O dono faz a conta da Etapa 1 no Anexo B, com a tabela de pontos do `docs/plano/regulamento.md`.
2. Ordena os pilotos pelos pontos. Empate se resolve pelos critérios de desempate do regulamento. Se ainda empatar, fica
   empatado até o sorteio.
3. Manda a classificação no grupo, em texto.
4. Se o banco de produção já estiver no ar (T1.3), lança o resultado mesmo assim. Quando o app sair, ele mostra a
   Etapa 1 sem retrabalho.
5. Na Etapa 1 não há descarte: ele só vale a partir de 2 etapas concluídas (ADR-0008).

## A confirmar com o dono

- **O horário da tomada de tempo em 16/01.** O dono ainda não sabe. Fica a confirmar com o kartódromo até
  segunda-feira, 11/01/2027, e entra na tabela da T3.4.
- **O DC com a melhor volta.** O DC conta como quem completou (DD-035), e pela regra de hoje levaria o +2. O dono está
  em dúvida. Recomendação: o DC perde o +2, que vai para o próximo piloto da Copa entre os que completaram. Sem
  resposta até segunda-feira, 11/01/2027, vale a recomendação.

## O que não entra nesta fase

- A importação do resultado do site ou do PDF (Fase 4, DD-034).
- Tela nova ou mudança de regra. O que a etapa de verdade pedir vai para o roadmap.

## A fase fecha quando

- A T3.1 a T3.5 estão feitas, com o relatório de cada uma ao Orquestrador.
- O `docs/ESTADO.md` registra a Etapa 1 lançada e conferida.
- Os achados da etapa estão no `docs/plano/achados.md`, cada um com o estado.

## Anexo A: a folha de exemplo do ensaio

Fictícia, no formato do PDF oficial (A-009). Nenhum nome real. Na tomada de tempo, a melhor volta é do Convidado X, e a
melhor entre os pilotos da Copa é do Piloto F: a pole é do Piloto F (DD-040).

| Folha | Kart | Piloto | Melhor volta | Situação |
| :---: | :---: | --- | --- | --- |
| 1 | 7 | Piloto C | 46,812 | |
| 2 | 15 | Convidado X | 46,402 | Não é da Copa. Melhor volta da sessão |
| 3 | 3 | Piloto A | 46,511 | Melhor volta entre os pilotos da Copa que completaram: o bônus é dele (DD-040 e DD-042) |
| 4 | 12 | Piloto F | 46,990 | |
| 5 | 5 | Piloto B | 47,204 | |
| 6 | 9 | Piloto H | 47,388 | |
| 7 | 1 | Piloto D | 47,602 | |
| 8 | 4 | Piloto E | 47,155 | DC, bandeira preta |
| NC | 11 | Piloto G | 46,450 | Não classificado. Melhor volta entre os pilotos da Copa, mas não completou: fica sem o bônus (DD-042) |

O que se lança e o que o app tem de mostrar, com peso 1,0:

| Piloto | Posição na Copa | Completou | Pole | Volta mais rápida | Base | Pontos esperados |
| --- | :---: | :---: | :---: | :---: | :---: | :---: |
| Piloto C | 1 | sim | | | 35 | 35 |
| Piloto A | 2 | sim | | sim | 32 | 34 |
| Piloto F | 3 | sim | sim | | 30 | 32 |
| Piloto B | 4 | sim | | | 28 | 28 |
| Piloto H | 5 | sim | | | 26 | 26 |
| Piloto D | 6 | sim | | | 25 | 25 |
| Piloto E | 7 | sim (DC) | | | 24 | 24 |
| Piloto G | vazia | não (NC) | | | 0 | 0 |

## Anexo B: a folha da conta à mão

Uma linha por piloto da Copa. Pontos = base da posição × peso, arredondado com o 0,5 para cima, mais os bônus
(`docs/plano/regulamento.md`). Na Etapa 1, de peso 1,0, os pontos são a base mais os bônus.

| Piloto | Posição na Copa | Base | × peso | Pole (+2) | Volta mais rápida (+2) | Pontos | No app | Confere |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| | | | | | | | | |
