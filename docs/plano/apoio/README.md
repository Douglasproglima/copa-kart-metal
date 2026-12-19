# Arquivos de apoio

Cópias, sem mudança, de arquivos da pasta de planejamento do dono. O Desenvolvedor leva cada uma ao destino final na
tarefa indicada. Depois do merge dessa tarefa, o Planejador remove a cópia daqui.

| Cópia | Destino final | Tarefa |
|---|---|---|
| `icones/icon-pwa-maskable-proposta.jpg` e `icones/monograma-favicon-proposta.jpg` | `scripts/assets/`, como fonte do `npm run icons` (`scripts/generate-icons.mjs`) | T2.2 |
| `marca/logo-oficial.png` | origem do logo otimizado de `docs/images/` e do brasão em WebP do app | T0.6 e Fase 2 |
| `icones/ui/*.svg` | `apps/web/src/assets/icons/` | Fase 2 |

Já saíram daqui, depois da T0.4 (PR #15), porque chegaram ao destino: o `tokens.css`, que foi para
`apps/web/src/styles/tokens.css` com os mesmos 70 valores e sem comentário, e o `favicon.svg`, que foi para
`apps/web/public/favicon.svg`.

Os dois JPG ficam até a T2.2. O `scripts/generate-icons.mjs` os lê daqui para gerar os PNG de `apps/web/public/icons/`.
Na T2.2, o Desenvolvedor copia os dois para `scripts/assets/` e aponta o script para lá. Depois do merge, o Planejador
remove as cópias daqui.

Antes de remover um arquivo daqui, procure pelo nome do arquivo, não só pelo caminho. O `generate-icons.mjs` monta o
caminho com `join('docs', 'plano', 'apoio', 'icones')`, e a busca por `apoio/` não o achou.

Fora de `apoio/`, a referência visual `docs/plano/referencias/05-tela-classificacao-proposta.png` fica no repositório
como modelo da tela de Classificação. Ela não tem destino e não sai.

## O que vale quando a cópia diverge do plano

| Na cópia | O que vale |
|---|---|
| O `DESIGN_SYSTEM.md` §7.2 traz `start_url: "/"` e o `name` com o ano | `start_url` e `scope` `"./"`, e o `name` "Copa Kart Metal", sem ano |
| O `DESIGN_SYSTEM.md` §1 sugere o link do Google Fonts | Fontes no próprio app, pelo `@fontsource`, sem Google Fonts |
| O `logo-oficial.png` tem 2,1 MB | O README usa a versão otimizada, com no máximo 150 KB. O app usa o brasão em WebP, com o peso medido |
| `icones/ui/helmet.svg` e `icones/ui/flag.svg` ficam fracos em 24 px | Redesenhar antes de usar, ou trocar pelo ícone equivalente do Lucide, de licença ISC |
| A referência 05 escreve "Peso 1.2x", com ponto | "Peso 1,2x", com vírgula (DD-018) |
| A referência 05 mostra os pilotos como "Piloto 01" e a próxima etapa com "[DATA]" | São marcadores. O app mostra o apelido e a data do campeonato atual |

## O que não veio da pasta do dono, e por quê

O prompt (§10) listava mais arquivos. Estes ficaram de fora, porque as decisões de 19/12/2026 já os superaram:

| Arquivo da pasta | No lugar dele |
|---|---|
| `championship-rules.json` | As constantes de `packages/shared` (ADR-0003) e o ADR-0008 |
| `Arquitetura/sql/20261219000000_schema_inicial.sql` e `Arquitetura/BANCO_DE_DADOS.md` | O ADR-0001 e a T1.1 |
| `Arquitetura/FRONTEND_ANGULAR.md` | O plano da Fase 2 e o `.claude/rules/design-system.md` |
| `Design System/DESIGN_SYSTEM.md` | O `.claude/rules/design-system.md`, que o resume já corrigido |
| `Ideias/Copa Kart Metal 2027 - Regulamento.md` | O `docs/plano/regulamento.md`, reescrito sem números fixos |
