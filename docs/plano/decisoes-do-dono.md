# Decisões do dono

As decisões que o dono tomou depois do prompt inicial. Nos pontos tratados aqui, este arquivo vale acima do
`prompt-inicial.md`.

Este arquivo só ganha linhas novas. Uma decisão antiga não se edita: se o dono mudar de ideia, entra uma linha nova que
diz qual linha ela substitui.

## Produto

| # | Data | Decisão |
|---|---|---|
| DD-001 | 19/12/2026 | O campeonato é configurável. Pode haver vários, e o admin marca qual é o atual. |
| DD-002 | 19/12/2026 | Outros campeonatos são outras temporadas do mesmo grupo. A marca, o logo e as cores não mudam. |
| DD-003 | 19/12/2026 | O admin informa os pilotos, as etapas, a data e a hora de cada etapa (fuso de São Paulo), o peso de cada etapa e qual é a Final. |
| DD-004 | 19/12/2026 | O peso tem uma casa decimal, vai de 0,1 a 5,0 e, sem informar, é 1,0. |
| DD-005 | 19/12/2026 | Os pontos de posição são o peso vezes a base, com o 0,5 arredondado para cima. A base fica no código: do 1º ao 5º, 35, 32, 30, 28 e 26; do 6º em diante, 31 menos a posição, com mínimo de 1. |
| DD-006 | 19/12/2026 | O bônus e o descarte ficam no código, com os valores de 2027, iguais para todo campeonato. |
| DD-007 | 19/12/2026 | No máximo uma Final por campeonato, em qualquer posição. O campeonato pode não ter Final. Sem Final, o desempate pula o critério da Final. |
| DD-008 | 19/12/2026 | "Mais recente" e "mais antiga", no desempate e no descarte, contam pelo número da etapa, não pela data. |
| DD-009 | 19/12/2026 | O piloto é cadastrado por campeonato. O mesmo amigo em dois campeonatos são dois cadastros. Não há tabela de inscrição. |
| DD-010 | 19/12/2026 | O admin lança só os pilotos do campeonato. Se alguém de fora correu junto, ele reordena as posições entre os pilotos do campeonato. |
| DD-011 | 19/12/2026 | O número do kart fica no resultado de cada etapa, e é opcional. |
| DD-012 | 19/12/2026 | A foto do piloto é opcional, fica no Storage do Supabase, num bucket público só de leitura, e só entra com o ok da pessoa. |
| DD-013 | 19/12/2026 | O piloto que sai continua na classificação com os pontos já feitos e faz 0 nas etapas seguintes. Nada some. |
| DD-014 | 19/12/2026 | A etapa cancelada fica na lista com o selo "Cancelada", não pontua e não conta para o descarte. |
| DD-015 | 19/12/2026 | O sorteio de desempate só acontece quando há empate. Até o admin registrar o sorteio, os empatados aparecem na mesma posição, com o selo "empate". |
| DD-016 | 19/12/2026 | A seta de subida e descida compara com a classificação depois da etapa concluída anterior. Na primeira etapa não há seta. Etapa cancelada não conta como anterior. |
| DD-017 | 19/12/2026 | A Classificação tem só as abas Geral e Por etapa. O bônus aparece como selo na linha do piloto. Não há aba de bônus. |
| DD-018 | 19/12/2026 | O peso se escreve "Peso 1,2x", com vírgula. |
| DD-019 | 19/12/2026 | A tela de Regras tem uma coluna por peso distinto do campeonato atual, com a Final indicada, e linhas até o número de pilotos. Embaixo, o texto do bônus, do descarte e do desempate. |
| DD-020 | 19/12/2026 | O regulamento para os pilotos é genérico, sem números fixos. Os pesos, as etapas e a Final vêm do campeonato atual. |
| DD-021 | 19/12/2026 | O logo vai no cabeçalho e os ícones entram. O brasão aparece na tela de abertura e na tela sem dados. O pack de ilustrações não entra. |
| DD-022 | 19/12/2026 | Fonte com licença OFL-1.1 é liberada, só para fontes. As fontes ficam no próprio app, sem Google Fonts, e funcionam sem internet. |
| DD-023 | 19/12/2026 | Os pilotos sabem que os dados são públicos. O app mostra só o apelido. |
| DD-024 | 19/12/2026 | A primeira corrida é em 16/01/2027, às 18:00. As quatro telas ficam no ar antes de 10/01/2027. |
| DD-025 | 19/12/2026 | O README cresce a cada fase. O texto dos Créditos passa pelo dono antes do merge. |
| DD-026 | 19/12/2026 | A licença é MIT, com o titular Douglasproglima. |
| DD-027 | 19/12/2026 | A licença MPL-2.0 é liberada só para ferramenta de teste, que fica nas `devDependencies` e não vai para o app. O caso é o `@axe-core/playwright` e o `axe-core`, que ele puxa. |
| DD-028 | 19/12/2026 | Na v1.0, o resultado da etapa é digitado à mão no Table Editor. Importar o resultado do site do Kartódromo de Betim é evolução posterior. A corrida de 16/01/2027 sai no site do kartódromo com o nome "COPA KART METAL - 2027". |
| DD-029 | 19/12/2026 | O selo do bônus de volta mais rápida diz "Volta + rápida +2". O da pole continua "Pole +2". |
| DD-030 | 19/12/2026 | Na Classificação Geral, o selo "Descarte ativo" aparece uma vez, no topo da lista, e não na linha de cada piloto. No detalhe do piloto, a etapa descartada continua riscada. |
| DD-031 | 19/12/2026 | Na Classificação Geral, os selos de bônus são os da última etapa concluída. |
| DD-032 | 19/12/2026 | O detalhe do piloto, com os pontos de cada etapa, abre na própria lista. Não há tela nova. |
| DD-033 | 19/12/2026 | A Copa tem tomada de tempo antes de cada corrida, e a pole é de quem faz a melhor volta nela. O admin lança a pole a partir da tomada de tempo, porque o resultado oficial da corrida não a traz. |
| DD-034 | 19/12/2026 | A integração com o sistema do Kartódromo de Betim é uma fase futura, depois da v1.0, que começa por um estudo. |
| DD-035 | 19/12/2026 | O piloto desclassificado (DC) segue a folha oficial: entra no último lugar entre os pilotos da Copa, como quem completou, e faz os pontos dessa posição, no mínimo 1. |
| DD-036 | 19/12/2026 | Quem cria apaga. A sessão que criou uma sobra, como a pasta que o `git worktree remove` deixou, apaga ela mesma com `cmd /c rd /s /q`, depois de conferir que a pasta é dela e não está em uso. O dono não recebe pasta para apagar. O `rm -rf`, o `Remove-Item -Recurse` e o `find -delete` continuam proibidos. |
| DD-037 | 19/12/2026 | Mesmo sendo um projeto simples e para amigos, a engenharia não fica de lado: Clean Code, SOLID, DRY, KISS, YAGNI, teste unitário que entrega valor e E2E, sem overengineering. Está no `.claude/rules/arquitetura.md` e no ADR-0010. |
| DD-038 | 19/12/2026 | O `packages/shared` tem cobertura mínima de 100% de ramos, e o teste falha abaixo disso. O app Angular não tem limite de cobertura. |
| DD-039 | 19/12/2026 | Entra um quarto papel, o DevOps, na sessão `DEVOPS-KART-METAL`. O nome fica sem o `-1.0`. O DevOps planeja e implementa o deploy e a integração: GitHub Actions, GitHub Pages, o Supabase de produção, o keep-alive e o Dependabot. A T0.3, a T0.5, a T1.3 e a T1.4 passam do Desenvolvedor para ele. O `.github/` sai do Desenvolvedor. |
| DD-040 | 19/12/2026 | Quando um convidado de fora da Copa faz a pole na tomada de tempo ou a melhor volta na corrida, o bônus vai para o melhor piloto da Copa naquela sessão, como a posição, que só conta entre os pilotos da Copa. |
| DD-041 | 19/12/2026 | Quem lança o resultado da etapa é o dono, depois da corrida, mesmo quando ele corre. Outra pessoa só anota a pole e guarda o PDF. |
| DD-042 | 19/12/2026 | Se o piloto da Copa com a melhor volta da corrida não completou, o +2 da volta mais rápida vai para o piloto da Copa com a melhor volta entre os que completaram. O banco guarda só a marca do bônus, e quem escolhe o dono dela é o admin. |
| DD-043 | 19/12/2026 | As migrations vão à produção pelo `deploy.yml`, no push da `main`, com a aprovação do dono no Environment `supabase-production`. É o caminho (b) do `docs/plano/deploy.md` (ADR-0011). |
| DD-044 | 19/12/2026 | A integração nativa do Supabase com o GitHub é desconectada, e o app do Supabase sai do repositório. |
| DD-045 | 19/12/2026 | A Fase 1 fecha com a release `v0.2.0`, que leva o esquema à produção pelo `deploy.yml`. Para o piloto, o app publicado não muda. |
| DD-046 | 19/12/2026 | O keep-alive roda uma vez por dia. |
| DD-047 | 19/12/2026 | A confirmação do dono para mexer no esquema de produção passa a ser o ok da release na conversa mais a aprovação dele no Environment `supabase-production`. Sessão nenhuma aprova deploy. |
| DD-048 | 19/12/2026 | A segunda sessão de desenvolvimento se chama `DESENVELVEDOR-AUXILIAR-KART-METAL-1.0`, com "DESENVELVEDOR", o nome com que o dono a abriu. Ela ocupa a vaga do `DESENVOLVEDOR-2-KART-METAL-1.0` da DD-103. Se o dono renomear a sessão, o `CLAUDE.md` e o `.claude/rules/sessoes.md` acompanham. |
| DD-049 | 19/12/2026 | O Dependabot só avisa. A PR dele é fechada sem merge, porque o commit sairia com o autor `dependabot[bot]`. Uma sessão refaz a atualização numa PR própria, com a conta Douglasproglima, citando a PR do bot. Regras em `.claude/rules/dependencias.md`. |
| DD-050 | 19/12/2026 | Quem completa faz no mínimo 1 ponto de posição, com qualquer peso: o mínimo de 1 vale também depois do peso, e não só na base. O peso continua de 0,1 a 5,0 (DD-004). Com os pesos de 0,5 para cima, nada muda. |
| DD-051 | 19/12/2026 | A função `public.rls_auto_enable()` e o event trigger `ensure_rls`, que a produção tem e nenhuma migration criava, entram nas migrations. Não se apagam na produção, e a trava de drift não ganha exceção. Uma migration com timestamp anterior ao esquema as recria, e a entrada `repair_applied` do `deploy.yml` a marca como aplicada na produção, com a aprovação do dono (A-016, ADR-0011). |
| DD-052 | 19/12/2026 | Na tela Etapas, brilha só o card da próxima etapa. A Final se destaca pelo selo do peso em `--ckm-primary`, sem o `--ckm-shadow-fire-glow` e sem o `.ckm-steel-card--active`. A regra de no máximo um brilho por tela fica como está. |
| DD-053 | 19/12/2026 | Os pilotos mudam ao longo do ano. Quando alguém novo aparece no meio do ano, o dono decide caso a caso, na hora de lançar o resultado, sem regra fixa. Se a pessoa é piloto da Copa, ele a cadastra em `drivers`, e as etapas anteriores valem 0 para ela. Se é convidado, ela não entra no app, não vai para `race_results`, e os pilotos da Copa ficam com as posições renumeradas entre eles. |
| DD-054 | 19/12/2026 | A abertura do app é animada e entra na `v1.0.0`. O `ckm-splash` ganha um efeito 3D só em CSS: o brasão com perspectiva e inclinação, um reflexo de luz como de metal, o brilho laranja pulsando, faíscas e o fade de saída. Fica 2,5 s a cada abertura, ou mais, se os dados demorarem. Com `prefers-reduced-motion`, o brasão aparece parado e sem a espera mínima, pela regra 9 do design system. O ícone `any` do manifesto vira o brasão sem fundo; o `maskable` e o `apple-touch-icon` não mudam. O CSS venceu o WebGL, que pediria um modelo 3D que não existe e uns 150 KB de biblioteca. |
| DD-055 | 19/12/2026 | O dono abriu a sessão `SITE-COPA-KART-METAL` para o site estático de divulgação, no repositório `Douglasproglima/copa-kart-metal-site`, publicado no GitHub Pages. O botão "Instalar" do site leva ao app, e o site complementa o README do app. A sessão escreve só no repositório do site, nunca no do app. O nome é exceção ao sufixo `-KART-METAL-1.0`, como o `DEVOPS-KART-METAL`. |
| DD-056 | 19/12/2026 | Da auditoria de UX e UI da `develop`, entram na `v1.0.0`: o nome do campeonato no Início (U1), a posição e o bônus por etapa no detalhe do piloto (U4), o selo do peso cinza na etapa cancelada (U7) e a versão `1.0.0` nos `package.json` (A3). U2, U3, U5, U6, U8, D2 a D5 e T1 vão para "Ajustes depois da v1.0". Não entram: o cabeçalho da Regras (U9), porque o selo por coluna já foi decidido; o cabeçalho cheio no desktop (U10); e o rótulo "Final" no selo (D7), porque o título da etapa já diz "Final" e a cor não é o único sinal. A contagem regressiva fica em `--ckm-font-size-3xl`, como o código já faz. |
| DD-057 | 19/12/2026 | Atualiza a DD-054: a espera mínima da abertura passa de 2,5 s para 4 s. O dono pediu depois de ver a abertura no celular. O fade de 0,4 s continua, e com `prefers-reduced-motion` não há espera. |
| DD-058 | 19/12/2026 | Toda alteração fecha com a limpeza e com a atualização do que ela toca: docs, ADRs, planos, roadmap, README e site. Nas palavras do dono: "a cada alteração, inovação, sempre devemos ao final ter o hábito obrigatório de limpeza, atualizar docs, adrs, planos, roadmap, readmes, site etc." A regra está no "Fechamento obrigatório" do `.claude/rules/git-workflow.md`. |
| DD-059 | 19/12/2026 | O fechamento da DD-058 é automático. A skill `/fechar-tarefa` faz a limpeza e confere branches, PRs abertas e docs. Nas palavras do dono: "Lembrar de sempre remover branchs temporárias local ou no remoto, conferir prs se ficar em abertos". Dois hooks do Claude Code no `.claude/settings.json`, com o ok do dono na conversa com o Planejador: um nega o `gh pr create` sem a seção "Fechamento", e outro avisa, sem bloquear, das sobras da sessão. O CI fica com a DevOps. |
| DD-060 | 19/12/2026 | Na abertura, o brasão fica bem maior, com bastante destaque. O dono pediu depois de ver a abertura no celular: com os 12rem de hoje (192 px), ele está "pequeno demais". A primeira proposta do Planejador era uns 80% da largura. Em 20/12/2026, depois do protótipo, o dono escolheu 75% da largura da tela, e no desktop o limite é a altura: até 60% dela, sem o teto de 22rem. O limite da altura é proposta do Planejador, para o dono ajustar ao ver. O U11 foi para a `v1.0.1`. O brilho laranja e as faíscas acompanham o tamanho. A imagem é refeita do `logo-oficial.png`, sem a margem transparente e com resolução para o tamanho novo, e o peso é medido. |
| DD-061 | 19/12/2026 | Cada etapa tem a lista dos pilotos confirmados, sujeita a alteração, e ela entra antes da `v1.0.0`. Atualiza a DD-009: passa a existir uma tabela de confirmação por etapa, que o admin preenche pelo painel. O piloto vê a lista no card da próxima etapa, no Início e na tela Etapas: o card mostra quantos estão confirmados e, ao tocar, os apelidos. Junto da lista, a linha "Lista sujeita a alteração. Atualizada em 15/01, 21h.", com a hora da última mudança feita pelo admin. As três escolhas foram do dono, nas opções que o Planejador ofereceu. |
| DD-062 | 19/12/2026 | Toda mudança de tela passa por um protótipo em HTML antes do Desenvolvedor. O Planejador faz o protótipo com as cores e as fontes do app, o dono opina nele, e só então a tarefa vai para o Desenvolvedor. O primeiro, o da DD-060 e da DD-061, foi um artifact do Claude. Em 20/12/2026, o dono pediu outro formato, porque não abre o artifact no celular: "prefiro uma imagem ao invés de um link". Desde então, o protótipo é um HTML de arquivo único, sem dependência externa, com o antes e o depois em 390x844, mais um PNG de cada tela tirado dele no Playwright. Os dois ficam fora do repositório, e o plano da tarefa registra o que o dono aprovou. |
| DD-063 | 20/12/2026 | Os "Ajustes depois da v1.0" viram a release `v1.1.0`: o selo do peso abaixo de 320 px, U2, U3, U5, U6, U8, D2 a D5 e T1 (DD-056). A frase do dono: "O item 3 acho que dá para virar um 1.1.0". As mudanças de tela, U2, U3, U5, U6 e U8, passam antes pelo protótipo (DD-062). |
| DD-064 | 20/12/2026 | O dono decidiu os protótipos da `v1.1.0`. Aprovados como estão: o pódio no Início (U2), o descarte explicado (U3), a próxima corrida como faixa de uma linha na Classificação (U5) e as cores do pódio na aba Por etapa com a etapa dos bônus na Geral (U6). O U8 mudou: o número grande fica, e o que sai é o número repetido no título. O card mostra o número e, ao lado, só "Etapa", ou "Final" na última. A frase do dono: "O número da etapa prefiro Grande e remover a duplicidade, ficando 1 Etapa, 2 Etapa". E sobre a Final: "lembrando que eu citei 7, mas temos que estar preparados para menos ou mais corridas". Por isso o número vem do `stage_number` e a palavra "Final" vem do `is_final`, nunca da posição nem do total de etapas. Vale na tela Etapas e no card da próxima corrida do Início. |
| DD-065 | 20/12/2026 | Os textos das telas ficam em português simples, sem termo técnico. A frase do dono: "O descarte até agora não entendi esse termo... Vamos usar os textos PTBR humanizados e simples de entender". O termo "Descarte" fica, porque é o do regulamento, e a frase do U3 o explica: a pior etapa não soma, o motivo, a Final sempre conta, e só vale depois de 2 etapas. Todos os textos das telas são revistos (U12), com os estados de erro, sem internet, banco pausado e vazio, e a tela Regras inteira. A regra de pontuação não muda: muda a forma de dizer. O Planejador entrega a tabela com o antes e o depois, e o dono aprova antes do Desenvolvedor (DD-062). |

## Processo

| # | Data | Decisão |
|---|---|---|
| DD-101 | 19/12/2026 | A `develop` é a integração e a branch padrão. A `main` é a produção e só recebe release, com o ok do dono, ou hotfix. Cada release ganha a tag `vX.Y.Z`. |
| DD-102 | 19/12/2026 | Todo commit sai com a conta Douglasproglima, sem coautor e com a mensagem em uma linha. |
| DD-103 | 19/12/2026 | As sessões se chamam `PLANEJADOR-KART-METAL-1.0`, `DESENVOLVEDOR-KART-METAL-1.0` e `ORQUESTRADOR-KART-METAL-1.0`. Uma segunda sessão de desenvolvimento, `DESENVOLVEDOR-2-KART-METAL-1.0`, tem o mesmo papel do Desenvolvedor, no próprio worktree. |
| DD-104 | 19/12/2026 | A cada etapa, quem criou um worktree, uma branch ou um contêiner o remove assim que o merge é confirmado. |
| DD-105 | 19/12/2026 | O projeto tem um roadmap com checklist (`docs/ROADMAP.md`), um estado atual (`docs/ESTADO.md`) e um registro de achados (`docs/plano/achados.md`), para qualquer sessão ou outra IA saber em que etapa está. |
