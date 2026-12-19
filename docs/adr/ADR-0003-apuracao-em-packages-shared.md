# ADR-0003: A apuração é calculada uma vez só, em `packages/shared`, com a conta em inteiros

- Estado: aceito
- Data: 2026-12-19

## Contexto

O rascunho deste ADR, na pasta de planejamento do dono, previa ler os pontos de uma matriz fixa de 30 posições por 5
pesos, guardada num `championship-rules.json`. Com o peso informado pelo admin em cada etapa (ADR-0001), a matriz não
cobre todos os casos, e os pontos passam a ser calculados.

A conta em ponto flutuante erra. Rodei em Node `Math.round(peso * base)` para os pesos de 0,01 a 5,00 e as bases de 1 a
35, contra a conta exata em inteiros: 10 casos saem errados. Um peso de uma casa decimal já erra: 2,3 × 25 dá
57,49999999999999 no JavaScript, e o `Math.round` devolve 57. O certo, com o 0,5 para cima, é 58.

O app precisa mostrar a classificação sem internet, a partir do último dado em cache.

## Decisão

- A apuração mora em `packages/shared`, em funções puras, sem I/O, testadas com Vitest.
- O app busca os dados brutos (ADR-0001) e calcula no aparelho. Não há Edge Function nem view de classificação.
- A conta usa o peso em décimos, como inteiro. O peso chega do banco com uma casa decimal e vira décimos com
  `Math.round(weight * 10)`, que é exato nessa faixa. Os pontos de posição são `floor((base × décimos + 5) / 10)`.
- A tabela base fica no código: do 1º ao 5º, 35, 32, 30, 28 e 26. Do 6º em diante, `max(1, 31 − posição)`.
- O bônus e o descarte ficam no código, com os valores de 2027, em constantes num arquivo só de `packages/shared`, com
  nomes em inglês. Não há colunas para eles no banco.
- O `championship-rules.json` não entra no repositório. Ele fica como histórico de 2027 na pasta do dono.
- A tela de Regras monta a tabela de pontos com a mesma função, a partir dos pesos do campeonato atual.

## Alternativas descartadas

- **Ler os pontos de uma matriz fixa**: só cobre os pesos de 2027 e 30 posições.
- **`Math.round(peso * base)`**: erra em 10 casos, um deles com peso de uma casa decimal.
- **View SQL ou Edge Function como apuração oficial**: segunda cópia da regra, arredondamento diferente e nada offline.
- **Bônus e descarte como colunas do campeonato**: o dono não pediu regra diferente por campeonato, e coluna que ninguém
  muda é peso no Table Editor.

## Consequências

- Os testes da apuração ficam todos no Vitest. A conta é conferida para todo peso de 0,1 a 5,0 e toda base de 1 a 35,
  contra a conta exata, e 2,3 × 25 = 58 tem teste próprio.
- A tabela de pontos de 2027 do ADR-0008 vira teste: a conta com os pesos daquele ano reproduz a tabela inteira. Conferi
  por script, com 0 divergência.
- Se um dia o dono quiser bônus ou descarte diferente por campeonato, as constantes viram colunas de `championships`, e
  um ADR novo registra isso. Como as constantes estão num lugar só, a troca muda um arquivo e as funções que o leem.
- Mudar a regra é um ADR novo e uma versão nova do app.
