## O quê

<!-- O que muda, em uma ou duas frases. -->

## Por quê

<!-- O motivo. A tarefa do plano ou a issue, se houver. -->

## Como verificar

<!-- Os comandos exatos e o que cada um mostrou agora, não de memória. -->

## Checklist

- [ ] Branch e título seguem `.claude/rules/git-workflow.md`
- [ ] `npm run lint`, `npm run format:check`, `npm test` e `npm run build` limpos
- [ ] Mudou tela: `npm run e2e` verde, com print em 390x844 nos projetos `android` e `iphone`
- [ ] Mudou o banco: migration nova, RLS ligada na tabela nova, `npm run db:reset`, `npm run db:test` e `npm run db:types` sem diferença
- [ ] Mudou o formato de uma resposta do Supabase: o `version` do `dataGroup` subiu
- [ ] Mudou o que o admin faz no painel: a PR diz o que muda para ele
- [ ] Mudou PWA (manifesto, service worker, ícone, atualização): o roteiro no Android e no iPhone, com print de cada passo
- [ ] Correção de defeito: o teste foi visto falhando antes do conserto, com o run vermelho e o verde
- [ ] Nenhum `.env`, chave secreta ou senha no diff
- [ ] Mudou workflow: action nova fixada por SHA completo, `permissions` mínimas e nenhum secret fora de Environment
- [ ] O que não foi verificado está dito aqui

## Fechamento

<!-- Marque cada item. O que não vale para esta PR fica sem marca e termina com "não se aplica: <motivo>". O check "fechamento" do CI confere isso e também o diff: se mudou apps/ ou packages/ sem o docs/ROADMAP.md, a linha "ROADMAP: não se aplica" abaixo basta, porque o Orquestrador marca o ROADMAP no merge (DD-106); se mudou uma tela (features, ui ou layout) sem o README.md nem o docs/images/, uma linha "README: não se aplica: <motivo>". -->

ROADMAP: não se aplica: o Orquestrador marca no merge

- [ ] Limpeza feita: worktree, servidor, prints e scratchpad. O que ficou de propósito está dito aqui, com até quando
- [ ] Doc, DD, ADR ou plano afetado atualizado, ou "nenhum, porque ..."
- [ ] Mudou tela: README e prints atualizados
- [ ] Site de divulgação precisa mudar? Sim ou não:
