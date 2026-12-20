# Estilo de escrita

Vale para o texto em português: `docs/`, `.claude/`, corpo de PR, commit e o texto que o piloto lê na tela. Não vale para
código, comando nem flag.

## Regras

- Frase curta. Uma ideia por frase.
- Sem travessão para colar duas ideias numa frase. Trocar por ponto, vírgula ou reescrever.
- Parágrafo curto. Um assunto por parágrafo.
- Tom de quem explica para um colega, não de relatório. Vocabulário simples.
- Afirmação técnica tem fonte: um comando rodado, um número medido, a documentação citada. Sem fonte, não entra.

## Evitar

- "Serve como", "funciona como" e "representa" quando "é" resolve.
- Elogio vago: "robusto", "poderoso", "incrível".
- Dizer que algo é importante sem dizer por quê.
- Negrito em todo item de lista.
- Frase genérica que serviria para qualquer projeto.

## Texto da tela

- Fala com os amigos da pista, com leveza, sem gíria que só um entende.
- Mensagem de erro diz o que aconteceu e o que fazer: "Sem internet. Mostrando a classificação de 19/12 às 21:00."
- Botão diz a ação: "Ver etapa", não "Clique aqui".

## Antes de entregar texto

Rodar `grep -rn "—" <arquivos alterados>` e reescrever cada ocorrência.
