# Arquivos de apoio

Cópias, sem mudança, de arquivos da pasta de planejamento do dono. O Desenvolvedor leva cada uma ao destino final na
tarefa indicada. Depois do merge dessa tarefa, o Planejador remove a cópia daqui.

| Cópia | Destino final | Tarefa |
|---|---|---|
| `tokens.css` | `apps/web/src/styles/tokens.css` | T0.4 |
| `icones/icon-pwa-maskable-proposta.jpg` | origem dos PNG de `apps/web/public/icons/` | T0.4 |
| `icones/monograma-favicon-proposta.jpg` | origem do `favicon-32.png` | T0.4 |
| `icones/favicon.svg` | `apps/web/public/favicon.svg` | T0.4 |
| `marca/logo-oficial.png` | origem do logo otimizado de `docs/images/` | T0.6 |

## O que vale quando a cópia diverge do plano

| Na cópia | O que vale |
|---|---|
| `tokens.css` tem comentários | O destino final vai sem comentário. Os valores não mudam |
| `favicon.svg` tem um comentário e um bloco `<metadata>` com C2PA (8.372 bytes) | O destino final vai sem os dois, com menos de 2 KB |
| Os JPG trazem metadados C2PA | Os PNG gerados saem sem metadado |
| O `DESIGN_SYSTEM.md` §7.2 traz `start_url: "/"` e o `name` com o ano | `start_url` e `scope` `"./"`, e o `name` "Copa Kart Metal", sem ano |
| O `DESIGN_SYSTEM.md` §1 sugere o link do Google Fonts | Fontes no próprio app, pelo `@fontsource`, sem Google Fonts |
| O `logo-oficial.png` tem 2,1 MB | O README usa a versão otimizada, com no máximo 150 KB |
