# ADR-0008: O regulamento: pontos, bônus, descarte e desempate, para qualquer número de pilotos e etapas

- Estado: aceito
- Data: 2026-12-19

## Contexto

O regulamento original de 2027 tinha uma tabela impossível. Do 16º ao 30º, "de 13 até 1" cobre 13 posições para 15
vagas: o 29º faria 0 e o 30º, −1. Ele também não dizia como desempatar nem o que acontece com o bônus da etapa
descartada.

Os rascunhos deste ADR e do ADR-0009, na pasta de planejamento do dono, corrigiram isso para 30 pilotos e 7 etapas, com
os pesos presos ao número da etapa. O dono decidiu em 19/12/2026 que pilotos, etapas, pesos e a Final são dados do admin
(ADR-0001). Este ADR reescreve a regra para N pilotos e M etapas e absorve o ADR-0009 do rascunho.

Decisões do dono que entram aqui, todas de 19/12/2026:

- no máximo uma Final por campeonato, em qualquer posição, e o campeonato pode não ter Final;
- etapa cancelada não pontua e não conta para o descarte;
- "mais recente" e "mais antiga" contam pelo número da etapa, não pela data;
- o sorteio só acontece quando há empate, e o admin o registra depois.

## Decisão

Uma etapa conta quando está concluída (`finished`). Etapa futura ou cancelada não entra em nenhuma conta abaixo.

### 1. Pontos de posição

- A base: do 1º ao 5º, 35, 32, 30, 28 e 26. Do 6º em diante, 31 menos a posição, com mínimo de 1. O 30º e quem vier
  depois fazem 1.
- Os pontos da etapa são o peso da etapa vezes a base, arredondados com o 0,5 para cima. A conta é a do ADR-0003.
- Quem completa faz no mínimo 1 ponto de posição, também depois do peso (DD-050). Com peso de 0,5 para cima, a conta
  já dá 1. O mínimo só muda o resultado com peso abaixo de 0,5: com 0,4, o 30º faz 1, e não 0.
- Quem não completou ou não correu faz 0 ponto de posição.

### 2. Bônus

- Pole: +2. Vale mesmo sem completar.
- Volta mais rápida: +2. Só vale se completar.
- Os dois somam, e somam depois dos pontos de posição, sem peso.

### 3. Descarte

- Cada piloto descarta uma etapa: a de menor total (posição mais bônus). O bônus sai junto.
- Só entram no descarte as etapas concluídas que não são a Final. A Final nunca é descartada.
- Ausência conta 0, então uma etapa em que o piloto faltou é a primeira candidata.
- Empate entre etapas: sai a de menor número. O total é o mesmo; muda só qual etapa aparece riscada.
- O descarte só vale quando o campeonato tem pelo menos 2 etapas concluídas que não são a Final. Com uma só, descartar
  zeraria todo mundo. Enquanto não vale, a tela mostra o total sem descarte. Quando vale, mostra o selo "Descarte
  ativo".

### 4. Desempate

Empate no total com descarte. Os critérios vão na ordem e se aplicam só aos que continuam empatados:

1. Mais vitórias.
2. Mais 2º lugares, depois mais 3º, e assim posição por posição até a maior posição lançada no campeonato.
3. Melhor posição na Final. Sem Final concluída, o critério é pulado.
4. Melhor posição na etapa de maior número em que pelo menos um dos empatados completou. Quem completou fica na frente
   de quem não completou. Os que seguirem empatados voltam para a etapa anterior, e assim por diante.
5. Sorteio: o menor `draw_order` fica na frente.

Contam todas as etapas concluídas, inclusive a descartada, e só as posições de quem completou. Bônus não contam.

O sorteio só é feito quando o empate acontece. Enquanto algum dos empatados estiver sem `draw_order`, eles aparecem na
mesma posição, com o selo "empate", e a posição seguinte pula: 1º, 2º, 2º, 4º.

### 5. Sem grid invertido

Não há grid invertido. Documentos antigos citavam um, mas ele não está no regulamento.

### Os pontos de 2027

Com os pesos que o dono usa em 2027 (etapas 1 e 2 com 1,0; 3 e 4 com 1,2; 5 com 1,5; 6 com 1,8; e a 7, Final, com 2,0),
a regra acima dá esta tabela. Ela é um exemplo e um teste, não a fonte: a fonte é a conta.

| Posição | 1,0 | 1,2 | 1,5 | 1,8 | 2,0 |
| :---: | :---: | :---: | :---: | :---: | :---: |
| 1º | 35 | 42 | 53 | 63 | 70 |
| 2º | 32 | 38 | 48 | 58 | 64 |
| 3º | 30 | 36 | 45 | 54 | 60 |
| 4º | 28 | 34 | 42 | 50 | 56 |
| 5º | 26 | 31 | 39 | 47 | 52 |
| 6º | 25 | 30 | 38 | 45 | 50 |
| 7º | 24 | 29 | 36 | 43 | 48 |
| 8º | 23 | 28 | 35 | 41 | 46 |
| 9º | 22 | 26 | 33 | 40 | 44 |
| 10º | 21 | 25 | 32 | 38 | 42 |
| 11º | 20 | 24 | 30 | 36 | 40 |
| 12º | 19 | 23 | 29 | 34 | 38 |
| 13º | 18 | 22 | 27 | 32 | 36 |
| 14º | 17 | 20 | 26 | 31 | 34 |
| 15º | 16 | 19 | 24 | 29 | 32 |
| 16º | 15 | 18 | 23 | 27 | 30 |
| 17º | 14 | 17 | 21 | 25 | 28 |
| 18º | 13 | 16 | 20 | 23 | 26 |
| 19º | 12 | 14 | 18 | 22 | 24 |
| 20º | 11 | 13 | 17 | 20 | 22 |
| 21º | 10 | 12 | 15 | 18 | 20 |
| 22º | 9 | 11 | 14 | 16 | 18 |
| 23º | 8 | 10 | 12 | 14 | 16 |
| 24º | 7 | 8 | 11 | 13 | 14 |
| 25º | 6 | 7 | 9 | 11 | 12 |
| 26º | 5 | 6 | 8 | 9 | 10 |
| 27º | 4 | 5 | 6 | 7 | 8 |
| 28º | 3 | 4 | 5 | 5 | 6 |
| 29º | 2 | 2 | 3 | 4 | 4 |
| 30º | 1 | 1 | 2 | 2 | 2 |

### O exemplo do regulamento

Com os pesos de 2027, a 7 como Final e sem bônus:

| | Posições | Pontos por etapa | Bruto | Descarte | Com descarte |
| :--- | :--- | :--- | ---: | :--- | ---: |
| Piloto A | 1, 1, 2, 3, 12, 15, 10 | 35, 35, 38, 36, 29, 29, 42 | 244 | Etapa 5 (29) | 215 |
| Piloto B | 15, 12, 10, 8, 4, 3, 2 | 16, 19, 25, 28, 42, 54, 64 | 248 | Etapa 1 (16) | 232 |

O piloto A empata 29 na Etapa 5 e na Etapa 6. Sai a de menor número, a 5. Conferi a tabela e o exemplo por script, com a
conta do ADR-0003: 0 divergência.

## Alternativas descartadas

- **Pontos presos ao número da etapa**, como no rascunho: só serve para 7 etapas.
- **Piso de 1 ponto só do 28º ao 30º**: corrigia a tabela original, mas empatava três posições.
- **Desempate por pódios somados**: no meio e no fim do grid quase todos empatam, e tudo acaba em sorteio.
- **Descarte só depois da penúltima etapa**: a parcial ficaria diferente da final quase o ano todo.
- **Ordem por data no desempate e no descarte**: uma etapa adiada trocaria a ordem sem ninguém perceber.
- **Sorteio feito de antemão para todos**: o dono quer o sorteio só quando o empate acontece.

## Consequências

- Os testes da apuração cobrem cada item acima, o exemplo do regulamento, a tabela de 2027 inteira, um campeonato com
  mais de 30 pilotos, um com 4 etapas e Final, e um sem Final.
- O empate sem sorteio é um estado normal da tela, com selo próprio, e precisa de teste.
- O admin registra o sorteio no `draw_order` quando o empate aparece. O guia do admin explica.
- A tela de Regras e o regulamento para os pilotos não têm números fixos: os pesos, as etapas e a Final vêm do
  campeonato atual.
- Mudar a regra é um ADR novo que substitui este.
