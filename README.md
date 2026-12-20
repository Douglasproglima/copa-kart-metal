<p align="center">
  <img src="apps/web/public/icons/icon-192.png" alt="Brasão da Copa Kart Metal" width="160" height="160">
</p>

<h1 align="center">Copa Kart Metal</h1>

<p align="center">
  O campeonato de kart dos amigos do Metal no seu celular: as etapas, os resultados e a classificação dos pilotos.
</p>

<p align="center">
  <a href="https://github.com/Douglasproglima/copa-kart-metal/actions/workflows/ci.yml"><img src="https://github.com/Douglasproglima/copa-kart-metal/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/Douglasproglima/copa-kart-metal/actions/workflows/deploy.yml"><img src="https://github.com/Douglasproglima/copa-kart-metal/actions/workflows/deploy.yml/badge.svg" alt="Deploy"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licen%C3%A7a-MIT-blue.svg" alt="Licença MIT"></a>
  <a href="https://angular.dev/"><img src="https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white" alt="Angular 22"></a>
  <img src="https://img.shields.io/badge/PWA-instal%C3%A1vel-5A0FC8" alt="PWA instalável">
</p>

<p align="center">
  <a href="https://douglasproglima.github.io/copa-kart-metal/"><strong>Abrir o app</strong></a>
</p>

<p align="center">
  <img src="docs/images/tela-inicio.png" alt="Tela Início, com o brasão com fogo sobre a pista, a próxima corrida, a contagem regressiva, os pilotos confirmados e o pódio até agora" width="200">
  <img src="docs/images/tela-classificacao.png" alt="Tela Classificação, aba Geral, com a variação de posição e os bônus" width="200">
  <img src="docs/images/etapas-390x844.png" alt="Tela Etapas, com o cartão de cada etapa" width="200">
  <img src="docs/images/regras-390x844.png" alt="Tela Regras, com a tabela de pontos por peso" width="200">
</p>

## O que é

A Copa Kart Metal é um app para acompanhar o campeonato de kart que os amigos do Metal disputam juntos. Ele abre no
navegador e foi feito para ser instalado na tela inicial do Android e do iPhone.

O app só lê. Quem lança o resultado de cada etapa é o admin, pelo painel do Supabase. Não existe login nem tela de
edição.

O app tem quatro telas, na barra inferior:

- **Início:** o nome do campeonato, numa faixa com o brasão flutuando sobre a pista quadriculada, com fogo nos escapamentos, a próxima corrida, com o peso, a contagem regressiva e os pilotos confirmados, e, depois da primeira etapa concluída, o pódio até agora, com um degrau por posição, que vira "Campeões do campeonato" quando não há mais etapa marcada. Quem empata fica no mesmo degrau, com o selo "empate". Os degraus sobem um depois do outro, e no fim do campeonato estouram fogos sobre o pódio. Com "reduzir movimento" no aparelho, tudo fica parado. Tocar em "N pilotos confirmados" abre a lista com o nome de cada piloto, e embaixo dela a hora da última mudança do admin.
- **Classificação:** a próxima corrida numa faixa de uma linha, a classificação geral, com o descarte aplicado e explicado em uma frase, com o link para as Regras, e o resultado de cada etapa, com o ouro, a prata e o bronze do pódio. A Geral diz de qual etapa são os bônus. Tocar num piloto abre, na
  própria lista, a posição, os pontos e os bônus dele em cada etapa, com a etapa descartada riscada.
- **Etapas:** a lista das etapas do campeonato, com data, peso e situação. O card da próxima etapa tem a mesma lista de confirmados.
- **Regras:** os pontos por posição e o regulamento.

<p align="center">
  <img src="docs/images/podio-empate-390x844.png" alt="Card do pódio no Início, com dois pilotos empatados no 2º degrau, cada nome numa etiqueta, e o selo empate" width="360">
</p>

Os pontos, o descarte e o desempate são calculados no próprio aparelho, a partir dos dados brutos do campeonato.

Ao abrir, o app mostra o brasão numa animação em 3D, por pelo menos 4 s, e fica nela até os dados chegarem. O brasão
flutua sobre a pista quadriculada, com a sombra no chão, e o capacete, o pneu, a bandeira e o troféu flutuam nos cantos.
Fogo sai dos quatro escapamentos do brasão. Quem pede menos movimento no aparelho vê tudo parado e entra direto.

<p align="center">
  <img src="docs/images/abertura-quadro-1.png" alt="Abertura do app, primeiro quadro: o brasão inclinado sobre a pista, com os quatro objetos nos cantos" width="140">
  <img src="docs/images/abertura-quadro-2.png" alt="Abertura do app, segundo quadro: o brasão com o fogo saindo dos escapamentos" width="140">
  <img src="docs/images/abertura-quadro-3.png" alt="Abertura do app, terceiro quadro: o brasão flutuando, antes de sumir" width="140">
</p>

## Instalar no celular

O app funciona no navegador e pode ficar na tela inicial, como um aplicativo.

**Android, pelo Chrome**

1. Abra o endereço do app.
2. Toque em "Instalar" no aviso que o app mostra, ou no menu do Chrome (os três pontos) e em "Instalar app".
3. Abra pelo ícone novo na tela inicial. O app abre sem a barra do navegador.

**iPhone, pelo Safari**

1. Abra o endereço do app no Safari. Outro navegador não instala.
2. Toque em Compartilhar, na barra de baixo.
3. Escolha "Adicionar à Tela de Início" e confirme.
4. Abra pelo ícone novo na tela inicial.

Sem internet, o app abre com a última classificação que ele carregou e avisa de quando ela é.

## Stack

| Parte | Tecnologia |
|---|---|
| App | Angular 22, com Signals, sem zone.js, instalável como PWA |
| Código compartilhado | TypeScript puro em `packages/shared` |
| Dados | Supabase: Postgres, RLS e leitura anônima |
| Testes | Vitest, pgTAP e Playwright (Android e iPhone) |
| Hospedagem | GitHub Pages, publicado pelo GitHub Actions |

## Como rodar

Use o Node da versão do `.nvmrc`.

```bash
npm ci
npm run build
npm test
npm run e2e
```

O `npm run e2e` serve o build sob `/copa-kart-metal/`, como o GitHub Pages, e roda nos dois navegadores. Antes da
primeira vez, instale-os com `npx playwright install chromium webkit`.

Com o computador ocupado (outra compilação, o Docker, outras sessões), o teste de acessibilidade do iPhone pode estourar os
30 s. Rode o e2e local com `npx playwright test --workers=2`. Para rodar duas vezes ao mesmo tempo, mude a porta do servidor:
`E2E_PORT=4311 npm run e2e`.

O banco local sobe com `npm run db:start` e precisa do Docker. O passo a passo está em
[`.claude/rules/testes.md`](.claude/rules/testes.md).

## Guia do admin

O admin lança tudo pelo Table Editor do painel do Supabase. O app só lê. Quatro tabelas importam:
`championships`, `drivers`, `stages`, `race_results` e `stage_entries`.

Para treinar sem tocar nos dados de verdade, suba o banco local com `npm run db:start` e abra o Studio em
`http://127.0.0.1:15323`. Ele já vem com dois campeonatos de exemplo, com nomes fictícios.

### Como usar o Table Editor

- Para criar uma linha: abra a tabela, clique no botão verde **Insert** (canto superior direito) e depois em **Insert row**. O
  formulário abre do lado direito.
- Para mudar uma linha que já existe: dê duplo clique na célula, edite e confirme.
- Os campos de verdadeiro ou falso (`is_current`, `is_final`, `completed`, `pole`, `fastest_lap`) são um menu
  **TRUE** ou **FALSE**. Não é uma caixa de marcar.
- O `status` da etapa é texto livre: digite exatamente `upcoming`, `finished` ou `cancelled`.
- Número com casa decimal leva ponto, e não vírgula: o peso 1,2 se digita `1.2`. Com vírgula, o Studio responde
  `invalid input syntax for type numeric`.
- O `id` de cada linha o banco gera sozinho. Deixe o campo `id` em branco.

### 1. Criar o campeonato

Na tabela `championships`, crie uma linha com o `name` (por exemplo, `Copa 2027`). O `name` é o título da tela Início. O
campeonato que o app mostra é o que tem `is_current` marcado. Só um campeonato pode ficar marcado. Para trocar, primeiro desmarque o anterior (`FALSE`) e depois marque o
novo (`TRUE`).

Marque o campeonato novo como atual só quando ele já tiver os pilotos e as etapas cadastrados e você quiser que o app passe a
mostrá-lo. Enquanto isso, o app continua no campeonato anterior.

<p align="center">
  <img src="docs/images/admin-championships.png" alt="Tabela championships no Table Editor do Supabase, com os dois campeonatos de exemplo" width="900">
</p>

### 2. Cadastrar os pilotos

Na tabela `drivers`, uma linha por piloto do campeonato:

- `championship_id`: o `id` do campeonato. Veja o `id` na coluna `id` da tabela `championships`.
- `nickname`: o apelido. Pode ficar vazio, se o piloto tem o primeiro nome. Não se repete dentro do campeonato.
- `first_name`: só o primeiro nome, de 1 a 20 caracteres e sem espaço no começo nem no fim. Pode ficar vazio. Nome
  composto, como "Ana Paula", é aceito. Nunca o sobrenome nem o nome completo, porque tudo o que o app mostra é público.
  Quem não tem apelido precisa do primeiro nome, e dois pilotos sem apelido não podem ter o mesmo primeiro nome no
  campeonato.
- `photo_path`: deixe vazio. A foto só entra com o ok da pessoa.
- `draw_order`: deixe vazio. Veja o sorteio, mais abaixo.

O app escreve o piloto assim, em todas as telas:

| `nickname` | `first_name` | Na tela |
|---|---|---|
| Trovão | Carlos | Trovão (Carlos) |
| Trovão | vazio | Trovão |
| vazio | Carlos | Carlos |

O mesmo amigo em dois campeonatos são dois cadastros.

<p align="center">
  <img src="docs/images/admin-drivers.png" alt="Tabela drivers no Table Editor, com as colunas nickname e first_name e pilotos de exemplo, um sem apelido" width="900">
</p>

### 3. Cadastrar as etapas

Na tabela `stages`, uma linha por etapa:

- `championship_id`, `stage_number` (a partir de 1, único no campeonato) e `title`.
- `location`: o local. Pode ficar vazio.
- `starts_at`: a data e a hora. Deixe vazio se a data ainda não existe. O banco guarda em UTC, então o fuso importa. Há dois
  caminhos, e o resultado certo para as 18:00 de Brasília é o mesmo: `21:00:00+00`.
  - **Formulário Insert row.** O campo é um seletor de data e hora, com a nota "Your local timezone will be automatically
    applied (-0300)". Ele não aceita o texto com o fuso. Escolha a data e a hora de Brasília, e o Studio aplica o fuso do
    seu navegador. Isso só está certo se o seu computador estiver no fuso de Brasília (-03).
  - **Edição na grade.** Dê duplo clique na célula `starts_at` e digite `2027-01-16 18:00-03`, sempre com o `-03`. A prévia
    mostra `Invalid Date` antes de salvar. É normal, e grava certo. Sem o `-03`, o banco assume UTC e a hora volta 3 horas
    adiantada (15:00 em Brasília).
  - **Para conferir** depois de gravar: a célula tem de mostrar `2027-01-16 21:00:00+00`.
- `weight`: o peso, de 0,1 a 5,0, com uma casa decimal e **ponto**: `1.2`. Sem informar, é 1,0.
- `is_final`: marque na Final. No máximo uma por campeonato, em qualquer etapa. O campeonato pode não ter Final.
- `status`: começa em `upcoming`. Não mude à mão antes da hora (veja o passo 5).

O Studio mostra a hora em UTC: as 18:00 de Brasília aparecem como `21:00:00+00`. Isso é o esperado.

<p align="center">
  <img src="docs/images/admin-insert-stages.png" alt="Formulário Insert row da tabela stages, com o seletor de data e hora e a nota do fuso" width="360">
</p>

<p align="center">
  <img src="docs/images/admin-stages.png" alt="Tabela stages no Table Editor, com as etapas de exemplo e a hora em UTC" width="900">
</p>

### 4. Lançar o resultado de uma etapa

Na tabela `race_results`, **uma linha por piloto do campeonato**, com a folha oficial do kartódromo (o PDF ou o site) ao
lado:

| Coluna | O que colocar |
|---|---|
| `championship_id`, `stage_id`, `driver_id` | Os `id` do campeonato, da etapa e do piloto. Olhe a coluna `id` de cada tabela (dá para ordenar por ela ou filtrar por coluna no topo da grade) |
| `completed` | Marcado para quem completou a corrida. Desmarcado para quem não completou |
| `finish_position` | A posição, a partir de 1. Vazia se `completed` está desmarcado. Não se repete na etapa |
| `pole` | Marcado no piloto da pole. No máximo um por etapa |
| `fastest_lap` | Marcado no piloto da volta mais rápida. No máximo um por etapa, e só quem completou |
| `kart_number` | O número do kart, de 1 a 999. Opcional |

<p align="center">
  <img src="docs/images/admin-race-results.png" alt="Tabela race_results no Table Editor, com os resultados de exemplo" width="900">
</p>

Dicas do formulário:

- O menu `completed` começa em "Select a value": escolha TRUE ou FALSE em toda linha.
- A chave **Create more**, embaixo, mantém o formulário aberto para a próxima linha. Com ela ligada, a segunda linha pode perder
  o valor de `completed` (`null value in column "completed"`), mesmo que a tela mostre TRUE. Escolha o valor de novo em cada
  linha, ou deixe o **Create more** desligado.
- A busca com IA do Studio não funciona no banco local. Use o filtro por coluna.

<p align="center">
  <img src="docs/images/admin-insert-race-results.png" alt="Formulário Insert row da tabela race_results, com o menu de completed" width="360">
</p>

De onde vem cada dado:

- **Posição.** É a da folha, que já segue a ordem de chegada com as penalidades aplicadas. Se correu alguém de fora da Copa,
  veja "Convidado", logo abaixo: as posições se renumeram só entre os pilotos do campeonato, sem buraco.
- **Convidado.** Quem correu de fora da Copa não entra em `race_results` e não aparece no app. Lance só os pilotos da Copa,
  com as posições renumeradas entre eles: quem chegou atrás do convidado sobe uma posição. Se o convidado fez a pole ou a
  melhor volta, o bônus vai para o melhor piloto da Copa naquela sessão.
- **Piloto novo no meio do ano.** Quem decide é o dono, caso a caso, na hora de lançar o resultado. Se a pessoa vai ser
  piloto da Copa daqui em diante, cadastre-a antes em `drivers`. As etapas anteriores valem 0 para ela, sem lançar nada. Se
  ela é convidada, siga o item "Convidado".
- **NC e EX.** Não classificado e excluído são "não completou": `completed` desmarcado, sem posição. Fazem 0 ponto de
  posição.
- **DC.** O desclassificado segue a folha: entra no último lugar entre os pilotos da Copa, com `completed` marcado, e faz
  os pontos dessa posição, no mínimo 1.
- **Quem faltou.** Não precisa de linha. A ausência conta 0.
- **Volta mais rápida.** O banco guarda só a marca de quem leva o +2, e não o tempo de cada volta. Quem escolhe é o admin,
  olhando a coluna da melhor volta na primeira página do PDF. Pule o convidado de fora e quem não completou (NC ou EX), e
  marque o primeiro piloto da Copa que sobrar.
- **Pole.** Não está no resultado da corrida. Ela vem da tomada de tempo, antes da corrida, e é do melhor piloto da Copa
  nessa sessão, mesmo que um convidado tenha feito a melhor volta. A pole vale mesmo para quem não completou.

### 5. Fechar a etapa

Só depois de lançar todas as linhas, mude o `status` da etapa para `finished`. Etapa `upcoming` ou `cancelled` não
pontua, mesmo com resultado lançado.

Depois de fechar a etapa, gere a cópia dos dados, que o app mostra quando o Supabase está fora do ar. Pelo celular, no
app do GitHub ou no navegador, abra o repositório `copa-kart-metal-site`, toque em Actions, depois em Pages, e em Run
workflow. Leva menos de um minuto. Faça o mesmo depois de qualquer mudança que o piloto vê: os confirmados, uma etapa
cancelada ou o sorteio.

### 6. Confirmar os pilotos de uma etapa

A lista que o piloto vê no card da próxima etapa vem da tabela `stage_entries`, uma linha por piloto e etapa:

- `championship_id`, `stage_id` e `driver_id`: o campeonato, a etapa e o piloto. A etapa e o piloto têm de ser do mesmo campeonato, senão o banco recusa.
- `confirmed`: começa em `TRUE`. Quem confirmou presença fica com `TRUE`.
- Para tirar um piloto da lista, **não apague a linha**: mude o `confirmed` dele para `FALSE`. Assim a hora da última mudança também vale para quem saiu.
- A hora que o app mostra, em "Atualizada em 15/01 às 21:00", é a da última linha que o admin mexeu naquela etapa, no horário de Brasília. Ela muda sozinha.
- Etapa sem nenhuma linha confirmada não mostra a linha dos confirmados no card.

O app só mostra a lista da próxima etapa, a primeira `upcoming` com data.

<p align="center">
  <img src="docs/images/etapas-confirmados-390x844.png" alt="Card da próxima etapa na tela Etapas, com a lista dos 21 pilotos confirmados aberta e a nota A lista pode mudar" width="360">
</p>

### 7. Cancelar uma etapa

Mude o `status` para `cancelled`. A etapa continua na lista, não pontua e não conta para o descarte.

### 8. Registrar o sorteio

O sorteio de desempate só acontece quando dois ou mais pilotos empatam em tudo. Registre o resultado no `draw_order` de
cada empatado: 1 fica na frente, 2 em seguida, e o número não se repete no campeonato. Enquanto algum dos empatados estiver
sem número, a apuração os mantém na mesma posição.

### 9. Se o projeto pausar

O plano grátis do Supabase pausa o projeto depois de dias sem uso. Para reativar, abra o painel, entre no projeto e use o
botão de restaurar.

Enquanto o projeto está pausado, o app lê uma cópia dos dados, publicada junto com o site a cada vez que o admin roda o
Pages do site (passo 5), em `https://douglasproglima.github.io/copa-kart-metal-site/dados/snapshot.json`. Ele mostra o
aviso "Mostrando os dados de 19/12 às 09:00. Os mais novos aparecem assim que o sistema voltar.", com a hora da cópia. O
que o admin lança depois dessa hora só aparece quando o projeto voltar. Se o admin esqueceu de rodar o Pages depois do
último lançamento, a cópia mostra o dado de antes dele. Se nem o projeto nem a cópia responderem, o app mostra uma tela
de erro.

<p align="center">
  <img src="docs/images/aviso-copia.png" alt="Tela Início com o aviso de que os dados vêm da cópia, e a hora dela" width="360">
</p>

## DevOps

O que publica o app, aplica as mudanças do banco e mantém tudo de pé. O detalhe de cada peça está no
[`docs/plano/deploy.md`](docs/plano/deploy.md).

| Ferramenta | Para que serve |
|---|---|
| GitHub Actions, `ci.yml` | Roda lint, formato, testes, build, e2e, os testes do banco e o `npm audit` em toda PR |
| GitHub Actions, `deploy.yml` | A cada release na `main`: aplica as migrations, publica o app e confere o endereço no ar |
| GitHub Pages | Hospeda o app em `douglasproglima.github.io/copa-kart-metal/` |
| Environment `supabase-production` | Segura a migration até o dono aprovar na tela do GitHub. É onde fica a senha do banco |
| Supabase CLI | Confere o banco de produção contra as migrations e aplica as novas |
| cron-job.org | Lê o banco duas vezes por dia, para o plano grátis do Supabase não pausar o projeto |
| GitHub Actions, `keep-alive.yml` | A mesma leitura, pelo GitHub. Fica no repositório para quando o agendamento do GitHub voltar a rodar |
| Pages do `copa-kart-metal-site` | Publica a cópia dos dados que o app mostra quando o Supabase está fora do ar. O admin roda depois de fechar cada etapa |
| Dependabot | Avisa toda semana das versões novas de pacotes e de actions |
| Cloudflare Tunnel (`cloudflared`) | Abre um link temporário para o dono testar uma versão no celular antes da release |
| actionlint | Confere os workflows na máquina, antes de cada PR que mexe neles |

Nenhuma chave secreta fica no repositório. A senha do banco existe só no Environment do GitHub, e a chave que o app
usa é a publicável, que é pública por desenho: quem protege os dados é a RLS do Supabase.

## Limitações

- O app só lê. O resultado de cada etapa é digitado à mão pelo admin, no painel do Supabase. Não há importação do site do
  kartódromo.
- Não há login, tela de edição, tema claro nem notificação.
- Os dados são públicos. O app mostra o apelido e o primeiro nome dos pilotos, nunca o sobrenome.
- O plano grátis do Supabase pausa o projeto depois de dias sem uso. Enquanto ele está pausado, o app mostra a cópia dos
  dados, com a hora dela, ou uma tela de erro, se a cópia também não responder.
- Cada leitura traz até 1000 linhas por tabela. Um campeonato de 35 pilotos e 7 etapas usa uma fração disso.
- A tela mostra o campeonato marcado como atual. Os outros campeonatos ficam no banco, mas o app não os lista.

## Como contribuir

Leia o [`AGENTS.md`](AGENTS.md) e o [`docs/ROADMAP.md`](docs/ROADMAP.md). Toda mudança sai da `develop` e volta por PR.

## Créditos

- Ideia e campeonato: os amigos do Metal, que correm juntos no kart.
- Desenvolvimento: [Douglasproglima](https://github.com/Douglasproglima).
- Fontes: Oswald e Roboto Condensed, sob a SIL Open Font License 1.1, servidas pelo próprio app com o Fontsource.
- Feito com Angular, Supabase e GitHub Pages.
- O app não tem vínculo com nenhum kartódromo e não tem fins lucrativos.

## Licença

[MIT](LICENSE), com o titular Douglasproglima.
