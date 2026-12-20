# ADR-0012: Uma cópia dos dados publicada com o site, para o app mostrar quando o Supabase falha

- Estado: aceito
- Data: 2026-12-20

O dono aceitou a cópia, gerada duas vezes por dia, no ritmo do keep-alive, e pediu que ela more no repositório do
site, e não num repositório novo (DD-066).

Atualizado em 20/12/2026: o schedule do GitHub não criou nenhuma run, e o dono gera a cópia à mão, pelo celular,
depois de cada lançamento (DD-071). O keep-alive passou para o cron-job.org (DD-072). A seção "Atualização" diz o que
mudou.

## Contexto

- O projeto grátis do Supabase pausa depois de dias sem atividade. Pausado, ele não volta sozinho: o dono religa no
  painel. O keep-alive diminui a chance, mas não a zera (ADR-0005).
- O dono quer que o piloto continue vendo os dados com o banco pausado, e não só uma mensagem (DD-065).
- O service worker não cobre esse caso. Medido no `ngsw-worker.js` do `@angular/service-worker` 22.3.4:
  - a estratégia `freshness` só devolve o cache quando o `fetch` rejeita ou passa do `timeout` (linhas 942 a 990);
  - uma resposta HTTP de erro, como o 540 do projeto pausado, chega à página como veio, e o cache não é usado;
  - quem nunca abriu o app, ou ficou mais de 7 dias sem abrir (o `maxAge`), não tem cache nenhum.
- O app e o site moram no GitHub Pages da mesma conta, na mesma origem: `douglasproglima.github.io/copa-kart-metal/` e
  `douglasproglima.github.io/copa-kart-metal-site/`. Os dois publicam por workflow (`build_type: workflow`, lido pela
  API do Pages em 20/12/2026).

## Decisão

Uma cópia das tabelas públicas é publicada junto com o site, e o app a lê quando o Supabase falha.

- O `pages.yml` do site ganha um `schedule` duas vezes por dia, 6 h depois do keep-alive do app. Ele continua sendo o
  único workflow que publica o site.
- Em toda rodada, por push ou por agenda, o job monta o mesmo artefato: os arquivos do site mais o
  `dados/snapshot.json`.
  - A publicação pelo `actions/deploy-pages` troca o site inteiro pelo artefato, como descreve a documentação do Pages
    com workflow próprio. Nada fica da publicação anterior, então a cópia precisa entrar em toda rodada.
  - Por isso não existe um segundo workflow de publicação. Dois workflows publicando o mesmo Pages apagariam a cópia um
    do outro.
- A cópia:
  - lê as cinco tabelas que o app lê (`championships`, `drivers`, `stages`, `race_results` e `stage_entries`) com
    `select=*` e a chave publicável, igual ao app. O `select=*` traz todas as colunas, e uma coluna nova no banco não
    quebra a cópia;
  - grava as linhas como o PostgREST devolve, mais a hora da leitura em `generatedAt`;
  - tem só o que a chave publicável já lê na internet. É dado público, e o arquivo também é.
- Quando a leitura falha:
  - na rodada agendada, o job falha antes de publicar. A cópia anterior continua no ar, e a falha fica no Actions do
    site;
  - na rodada por push, o job baixa a cópia que está no ar e publica com ela, para a mudança do site não apagar a cópia.
    Se nem essa existir, o job falha.
- Nada é commitado. A cópia só existe no artefato do Pages, então não há commit de robô na `main` do site, que tem
  ruleset.
- O app:
  - quando o Supabase responde erro ou não responde, a camada `data/` lê a cópia. A URL da cópia fica no `environment`,
    como a do Supabase;
  - a store fica pronta com os dados da cópia e guarda que a origem é a cópia, com a hora dela;
  - a tela mostra um aviso com a hora da cópia, no lugar da tela de erro;
  - a tela de erro só aparece quando nem o Supabase nem a cópia respondem;
  - a URL da cópia entra num `dataGroup` do service worker, para valer também sem internet.
- A leitura agendada do site também mantém o projeto acordado. Ela é um segundo keep-alive, no próprio GitHub, em outro
  repositório e em outros horários (ADR-0005).

## Alternativas descartadas

- **Um repositório novo só de dados**: o dono preferiu usar o do site (DD-066).
- **Só JSON no repositório, sem Supabase**: cada mudança de dado viraria PR e release na `main`, e a camada de dados
  seria reescrita antes de 16/01. O dono escolheu o Supabase com a cópia JSON em 20/12/2026.
- **Publicar a cópia junto com o app, todo dia**: cada build grava um `timestamp` novo no `ngsw.json`
  (`fesm2022/config.mjs`, linha 101), e o service worker identifica a versão pelo hash do manifesto inteiro
  (`hashManifest`, linha 1478 do `ngsw-worker.js`). O aviso de versão nova apareceria todo dia. E a `main` do app só
  publica release.
- **Commitar a cópia numa branch e ler pelo `raw.githubusercontent.com`**: o commit seria do robô, e todo commit do
  projeto é da conta Douglasproglima.
- **Supabase Storage ou outro banco**: o Storage pausa junto com o projeto, e outro banco é infraestrutura a mais.
- **Só guardar o último dado no aparelho**: não cobre quem nunca abriu o app, e o Safari apaga o que fica dias sem uso
  (`.claude/rules/pwa-github-pages.md`). A cópia cobre também quem já abriu.

## Consequências

- Com o projeto pausado, o banco não recebe dado novo, então a última cópia boa tem o mesmo conteúdo do banco. O atraso
  máximo, com o projeto acordado, é de meio dia.
- O workflow mora no repositório do site, e quem escreve nele é a `SITE-COPA-KART-METAL` (DD-055). A URL do Supabase e
  a chave publicável viram variáveis (`vars`) do repositório do site, criadas pelo Orquestrador.
- O formato da cópia é um contrato entre os dois repositórios. A camada `data/` do app é a única que o conhece, e o
  teste dela usa um exemplo do arquivo.
- O site não pode ter uma pasta `dados/` própria: ela é da cópia.
- Os dois keep-alives estão no GitHub. Uma falha geral dos agendamentos do GitHub derruba os dois. O dono escolheu só o
  GitHub em 20/12/2026, sem um agendador de fora (DD-046).
- O `max_rows` de 1000 do Supabase vale também para a cópia (A-015).

## Atualização: a cópia rodada à mão

O schedule do GitHub não criou nenhuma run nos dois repositórios, o do app e o do site. O Orquestrador mediu o
`total_count` 0 nos dois em 20/12/2026, e a sonda da #139 confirmou. Sem o schedule, a cópia não se renova sozinha.

- O dono gera a cópia à mão, pelo celular, no app do GitHub ou no navegador: no repositório do site, Actions, Pages,
  Run workflow (DD-071).
- Ele roda depois de cada lançamento que o piloto vê: o resultado de uma corrida, a etapa fechada ou cancelada, e os
  confirmados. O mesmo job de sempre, pelo `workflow_dispatch`: nada muda no workflow.
- O `schedule` continua no `pages.yml`. Se o GitHub voltar a rodar, a cópia volta a se renovar sozinha também.
- As consequências mudam assim:
  - a cópia tem o dado do último Run workflow, e não o de meio dia atrás. Se o dono esquecer, o app, com o projeto
    pausado, mostra o dado de antes do último lançamento, com a hora da cópia no aviso;
  - o workflow do site deixa de ser um keep-alive. Quem mantém o projeto acordado é o cron-job.org, fora do GitHub
    (DD-072, ADR-0005). A falha geral dos agendamentos do GitHub, que derrubaria os dois keep-alives, já não derruba
    nenhum.
