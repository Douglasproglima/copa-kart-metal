# Copa Kart Metal: para qualquer agente de IA

App PWA que mostra as etapas, os resultados e a classificação do campeonato de kart entre os amigos do Metal. Só lê: o
admin lança tudo pelo painel do Supabase, e o app não tem login nem tela de edição. Angular 22 no GitHub Pages, Supabase
grátis para os dados.

## Ordem de leitura

1. `docs/ESTADO.md`: em que fase estamos, o que está em andamento e o próximo passo de cada sessão.
2. `docs/ROADMAP.md`: as fases e as tarefas, com o que já terminou.
3. `CLAUDE.md` e `.claude/rules/`: as regras do projeto. Valem para qualquer agente, não só para o Claude.
4. `.claude/rules/arquitetura.md` e o ADR-0010: as camadas, a direção das dependências, o que não se cria e o que
   testar. Leia antes de escrever código.
5. `docs/plano/decisoes-do-dono.md`: as decisões do dono, com data. Nos pontos que trata, vale acima do prompt inicial.
6. `docs/adr/`: as decisões de arquitetura.
7. `docs/plano/achados.md`: os defeitos e riscos encontrados, e o que foi feito com cada um.

O plano de cada fase está em `docs/plano/`.

## As três regras que não se quebram

- **Commit só com a conta Douglasproglima**, sem linha de coautor, sem assinatura de ferramenta e com a mensagem em uma
  linha. Os hooks de `.githooks/` recusam o resto. Em todo clone ou worktree novo, rode
  `git config core.hooksPath .githooks` antes do primeiro commit.
- **Nunca commitar segredo**: `.env`, chave secreta do Supabase, senha do banco ou token. O repositório é público. Se
  acontecer, a chave é trocada no painel na hora, porque apagar o commit não basta.
- **O merge na `main` é release e publica o app.** Ele só sai com o ok do dono na conversa. Toda tarefa sai da `develop`
  e volta para ela por PR.
