# PWA no Android e no iPhone, hospedada no GitHub Pages

## O manifesto

- `name`, `short_name`, `lang: "pt-BR"`, `display: "standalone"`, `theme_color` e `background_color` iguais aos tokens.
- `start_url: "./"` e `scope: "./"`, relativos. Um caminho absoluto quebra quando o app mora em `/copa-kart-metal/`.
- Ícones de 192 e 512 px, e um de 512 px com `purpose: "maskable"`, com a margem de segurança, para o Android não cortar o
  desenho.

## O iPhone tem regras próprias

- O Safari não tem o aviso de instalação (`beforeinstallprompt`). Quem instala vai em Compartilhar e depois em "Adicionar à
  Tela de Início". O app mostra essa instrução só no Safari do iPhone e só quando ainda não está instalado
  (`navigator.standalone` falso).
- `apple-touch-icon` de 180 px, `apple-mobile-web-app-title` e a cor da barra de status no `index.html`.
- O Safari pode apagar o armazenamento de um site que ficou dias sem ser aberto. O app nunca depende de dado guardado no
  aparelho para funcionar: o cache é bônus, não estado.
- Notificação push no iPhone só existe com o app instalado e pede permissão explícita. Está fora do escopo até o prompt
  pedir.

## O service worker

- `@angular/service-worker`, registrado só no build de produção.
- `assetGroups`: o casco do app em `prefetch` e as imagens em `lazy`.
- `dataGroups`: as leituras do Supabase (`https://<projeto>.supabase.co/rest/v1/**`) com a estratégia `freshness`, um
  `timeout` curto e um `maxAge` de dias. Sem internet, o app abre com a última classificação e diz quando ela foi
  atualizada.
- **O `version` do `dataGroup` sobe quando o formato da resposta muda.** Sem isso, o celular de quem abriu o app ontem
  devolve do cache uma resposta no formato velho, e a tela nova quebra só para ele.
- Atualização do app: `SwUpdate.versionUpdates`, ao ver `VERSION_READY`, mostra um aviso de versão nova e recarrega quando
  o piloto toca. Procurar atualização também no `visibilitychange`, porque o iPhone deixa o app suspenso em vez de fechar.
- **A saída de emergência.** Se um service worker com defeito for publicado, publicar o `safety-worker.js` do Angular no
  lugar do `ngsw-worker.js`. Ele desregistra o service worker nos aparelhos. Escrever o passo a passo no `docs/` antes de
  precisar.

## O GitHub Pages

- O app mora em `https://douglasproglima.github.io/copa-kart-metal/`. O build usa `--base-href /copa-kart-metal/`, a não ser
  que um domínio próprio seja configurado.
- O GitHub Pages não reescreve rota. O build copia o `index.html` para `404.html`, para o link direto de uma tela funcionar
  na primeira visita. Depois que o service worker instala, ele mesmo serve o `index.html` nas navegações.
- Um arquivo `.nojekyll` vai junto, para o GitHub Pages não ignorar pasta que começa com `_`.
- A publicação é pelas actions oficiais do Pages, a cada push na `main`. Ninguém publica à mão.
- HTTPS é obrigatório para o service worker, e o GitHub Pages já dá.

## Como provar

- O que é de PWA só se prova no build de produção servido no mesmo caminho do GitHub Pages. O `ng serve` não registra o
  service worker.
- Antes de dizer que uma mudança de PWA terminou, o roteiro no aparelho de verdade (`.claude/rules/testes.md`): instalar no
  Android e no iPhone, abrir sem internet, publicar uma versão nova e ver o aviso de atualização.
