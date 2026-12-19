# Regulamento da Copa Kart Metal

O texto para os pilotos. Vale para qualquer campeonato do grupo. Quantas etapas, o peso de cada uma e qual é a Final são
definidos pelo admin em cada campeonato, e a tela de Regras do app mostra os números do campeonato atual.

A regra técnica, com os casos de teste, está no ADR-0008.

## A ideia

O peso das etapas cresce ao longo do ano. Quem começa mal tem chance real de recuperar, e a disputa vai até a última
bandeirada.

## Quem é piloto da Copa

- O piloto da Copa está cadastrado no campeonato. Só ele aparece no app e soma pontos.
- O convidado corre a bateria, mas não entra no app. As posições contam só entre os pilotos da Copa: quem chega atrás
  de um convidado sobe uma posição.
- O grupo muda ao longo do ano. Tem quem corre todas as etapas, quem falta, quem desiste e quem entra depois. A etapa
  em que o piloto da Copa faltou vale 0 para ele.
- Quando alguém novo aparece no meio do ano, o admin decide caso a caso, na hora de lançar o resultado. Não tem regra
  fixa:
  - se a pessoa passa a ser piloto da Copa, ela entra no campeonato, e as etapas anteriores valem 0 para ela;
  - se é convidado, ela fica fora do app, e os pilotos da Copa daquela bateria sobem de posição.

## Pontos de posição

Cada posição tem uma pontuação base:

| Posição | Base |
| :---: | :---: |
| 1º | 35 |
| 2º | 32 |
| 3º | 30 |
| 4º | 28 |
| 5º | 26 |
| 6º em diante | 31 menos a posição: 25 no 6º, 24 no 7º, e assim por diante, até 1 |

Do 30º para baixo, todo mundo que completa faz 1 ponto. Cada posição vale pelo menos o mesmo que a de baixo.

Os pontos da etapa são a base vezes o peso da etapa, arredondados para o inteiro mais perto. Quando a conta dá meio
ponto exato, arredonda para cima. Numa etapa de peso 1,5, o 1º faz 35 × 1,5 = 52,5, que vira 53.
Quem completa faz pelo menos 1 ponto, qualquer que seja o peso.

Quem não corre ou não completa a bateria não faz ponto de posição. Quem é desclassificado (bandeira preta) fica no
último lugar entre os pilotos da Copa e faz os pontos dessa posição.

## Bônus

- **Pole position:** +2 pontos, mesmo sem completar a corrida. A pole é do piloto da Copa que faz a melhor volta na
  tomada de tempo antes da corrida.
- **Volta mais rápida:** +2 pontos, só se completar a corrida. É do piloto da Copa com a melhor volta na corrida entre
  os que completaram. Se quem fez a melhor volta não completou, o bônus vai para a melhor volta seguinte de quem
  completou.
- Se um convidado de fora da Copa fizer a melhor volta, na tomada de tempo ou na corrida, o bônus vai para o melhor
  piloto da Copa naquela sessão, do mesmo jeito que a posição só conta entre os pilotos da Copa.
- Os dois somam. Dá para fazer +4 numa etapa.
- O bônus não é multiplicado pelo peso.

## Descarte

- Cada piloto descarta a sua pior etapa. Conta o total da etapa: pontos de posição mais bônus. O bônus sai junto.
- A Final nunca é descartada.
- Uma etapa em que o piloto faltou vale 0 e é a primeira a sair.
- Se duas etapas empatam como a pior, sai a de número menor.
- Etapa cancelada não entra na conta.
- Durante o ano, o descarte começa a valer quando o campeonato tem pelo menos 2 etapas concluídas, sem contar a Final.
  Antes disso, a classificação mostra o total sem descarte.

## Desempate

Se dois ou mais pilotos terminam com os mesmos pontos, vale esta ordem. Cada critério só separa quem ainda está
empatado:

1. Mais vitórias.
2. Mais 2º lugares. Se continuar empatado, mais 3º lugares, e assim por diante.
3. Melhor posição na Final. Se o campeonato não tem Final, este critério não conta.
4. Melhor posição na etapa mais recente em que pelo menos um dos empatados completou a corrida. Se continuar empatado,
   a etapa anterior, e assim por diante. Vale a ordem do número da etapa.
5. Sorteio feito pela organização.

Contam todas as etapas, inclusive a descartada, e só as posições de quem completou. Bônus não conta no desempate.

O sorteio só acontece quando o empate aparece. Até ele sair, os empatados ficam na mesma posição na classificação, com o
selo "empate".

## Um exemplo

Um campeonato de 7 etapas, com peso 1,0 nas etapas 1 e 2, 1,2 nas 3 e 4, 1,5 na 5, 1,8 na 6 e 2,0 na 7, que é a Final.

- O **Piloto A** começa voando: vence as etapas 1 e 2 (35 + 35), faz 2º na 3 (38) e 3º na 4 (36). Depois cai: 12º na
  etapa 5 (29), 15º na 6 (29) e 10º na Final (42).
- O **Piloto B** começa devagar e nunca vence: 15º na etapa 1 (16), 12º na 2 (19), 10º na 3 (25) e 8º na 4 (28). Na reta
  final ele embala: 4º na etapa 5 (42), 3º na 6 (54) e 2º na Final (64).

| | Total | Etapa descartada | Total com descarte |
| :--- | ---: | :--- | ---: |
| Piloto A | 244 | Etapa 5 (29) | 215 |
| Piloto B | 248 | Etapa 1 (16) | 232 |

O A empata 29 na etapa 5 e na 6, então sai a de número menor. O B termina na frente sem nenhuma vitória: ele descarta
uma abertura fraca, e o A perde uma etapa de peso 1,5.
