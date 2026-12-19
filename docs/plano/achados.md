# Achados

Defeitos e riscos encontrados no projeto, e o que foi feito com cada um. Quem acha registra aqui, numa linha nova. O
estado muda quando o achado é resolvido ou aceito como risco.

Estados: `aberto`, `a investigar`, `resolvido na PR #n` e `aceito como risco`.

| # | Data | Quem achou | Achado | Onde | Estado |
|---|---|---|---|---|---|
| A-001 | 19/12/2026 | Orquestrador | Um commit gravado fora do `git commit` (rebase, merge, revert, cherry-pick) ou com a identidade vinda do ambiente passava pelo `pre-commit` sem ser conferido. | `.githooks/` | resolvido na PR #1 (o `pre-push` confere tudo de novo) |
| A-002 | 19/12/2026 | Orquestrador | O squash do GitHub punha a lista de commits no corpo da mensagem, e o commit na `develop` saía com várias linhas. | Configuração do repositório no GitHub | resolvido na PR #1 (título da PR e corpo vazio) |
| A-003 | 19/12/2026 | Orquestrador | O e-mail de trabalho do dono aparecia em arquivos do repositório, que é público. | `.claude/rules/git-workflow.md` e a skill `nova-tarefa` | resolvido na PR #1 |
| A-004 | 19/12/2026 | Orquestrador | O `--no-verify` pula os hooks. O `.claude/settings.json` só nega isso dentro do Claude Code; fora dele, nada impede. | `.githooks/` | aceito como risco (quem precisar pular um hook pergunta ao dono antes) |
| A-005 | 19/12/2026 | Planejador | Peso vezes base em ponto flutuante erra o arredondamento: 2,3 × 25 dá 57,49999999999999 no JavaScript, e o `Math.round` devolve 57 em vez de 58. São 10 casos errados para os pesos de 0,01 a 5,00. | Apuração | aberto (a conta em décimos inteiros entra no ADR-0003, e a T1.2 tem o teste) |
| A-006 | 19/12/2026 | Planejador | A hora da etapa digitada sem fuso no Table Editor pode ser lida em UTC, e a corrida das 18:00 apareceria às 15:00. | `stages.starts_at` | aberto (medido na T1.1; o guia do admin manda digitar com `-03`) |
| A-007 | 19/12/2026 | Planejador | O GitHub desliga workflow agendado em repositório público depois de 60 dias sem atividade, e o keep-alive pararia sem aviso. | Keep-alive do Supabase | aberto (a T1.4 confere e diz como evitar) |
| A-008 | 19/12/2026 | Planejador | Os JPG do ícone e do monograma trazem metadados C2PA, e o `favicon.svg` traz um bloco `<metadata>` com C2PA e um comentário (8.372 bytes). | `docs/plano/apoio/icones/` | aberto (a T0.4 gera os PNG sem metadado e limpa o SVG) |
| A-009 | 19/12/2026 | Orquestrador | A importação do resultado (evolução depois da v1.0) dependeria de uma API pública em JSON do site de resultados do Kartódromo de Betim, que não é nossa e pode mudar sem aviso. O que se viu: `GET /api/baterias?data=AAAA-MM-DD` lista as baterias do dia, e `GET /api/bateria/<sessionId>` traz a classificação com posição, kart, piloto, voltas, melhor volta e se foi a melhor volta da sessão. A pole não aparece na bateria e talvez venha de outra sessão, pelo campo `tipo`. | Importação do resultado | a investigar |
| A-010 | 19/12/2026 | Orquestrador | O campo `piloto` da API do kartódromo traz o nome real, que não pode ir para o nosso banco público. A importação precisaria de um mapeamento do nome do site para o apelido, e esse mapeamento também não pode ficar público. | Importação do resultado | a investigar |
| A-011 | 19/12/2026 | Orquestrador | Gravar no banco a partir da importação pede a chave secreta fora do navegador: um workflow ou uma Edge Function. Isso pede ADR próprio. | Importação do resultado | a investigar |
