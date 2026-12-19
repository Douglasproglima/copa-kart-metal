# Dependências

## Antes de adicionar um pacote

1. Resolve algo que poucas linhas de código próprio não resolvem. Pacote para uma função de dez linhas não entra.
2. Licença compatível com uso livre: MIT, Apache 2.0, BSD ou ISC. Conferir antes, no `package.json` do pacote. Fonte é a
   exceção: a OFL-1.1 vale só para pacote de fonte (`@fontsource/*` ou arquivo local), decisão do dono em 19/12/2026.
   Ferramenta de teste também: a MPL-2.0 vale só para `devDependency` que não vai para o app, como o
   `@axe-core/playwright` e o `axe-core`, decisão do dono em 19/12/2026.
3. Manutenção ativa: release nos últimos 12 meses.
4. Sem vulnerabilidade conhecida: `npm audit` limpo depois de instalar.
5. Compatível com o Angular 22 e com a versão do Node do `.nvmrc`.
6. Mede o peso no build. O orçamento do `angular.json` vale para o pacote novo também.

O pacote novo é dito na PR, com o motivo.

## Versões

- Um `package-lock.json` na raiz, commitado. O CI e quem monta o ambiente usam `npm ci`.
- Ferramenta roda pela versão fixada no `package.json`, nunca solta: nada de `npx <ferramenta>@latest` no CI nem nas
  skills. Uma ferramenta que muda toda semana quebra o CI sem ninguém ter mexido no código. Vale para o Supabase CLI, o
  Playwright e o axe.
- A versão do Node fica no `.nvmrc` e no `engines` do `package.json`, e o CI lê a mesma.
- Atualização de versão principal do Angular só por `ng update`, nunca trocando o número no `package.json` à mão.

## Dependabot

O Dependabot só avisa (DD-049). O commit dele sairia com o autor `dependabot[bot]`, e todo commit do projeto é da conta
Douglasproglima (`.claude/rules/git-workflow.md`).

- Ele abre uma PR semanal agrupada contra a `develop`, uma para npm e uma para as GitHub Actions.
- Ele não avisa a versão principal do que é preso ao Angular: o `@angular/*`, o `typescript` (também a versão menor) e
  as ferramentas de lint e de teste. Essas sobem com o `ng update`, numa PR própria. A lista está no
  `.github/dependabot.yml`.
- A PR do bot nunca é mergeada. O Orquestrador passa a atualização a quem é dono do arquivo:
  - npm, ao Desenvolvedor;
  - GitHub Actions, ao DevOps.
- Quem recebe refaz a atualização numa PR própria, numa branch `chore/<nome>`, com a conta Douglasproglima. O corpo cita
  a PR do bot pelo número.
- Ler o changelog antes. Versão principal nova é decisão, não rotina: entra numa PR própria, com o que mudou.
- A PR refeita passa pelo Orquestrador, com o CI verde, como qualquer outra.
- Depois do merge da refeita, o Orquestrador fecha a do bot sem merge, com um comentário que aponta a refeita. Fechar
  antes faz o aviso sumir sem a atualização ter entrado.

## Quando uma vulnerabilidade trava o CI

Acontece de um alerta novo cair numa dependência transitiva e o `npm audit` do CI passar a falhar sem mudança nenhuma no
código.

1. Achar quem puxa a versão vulnerável: `npm ls <pacote>`.
2. Se a dependência direta já tem versão que corrige, subir ela.
3. Se não tem, um `overrides` no `package.json` da raiz com a versão corrigida, numa PR própria que cita o alerta (o GHSA).
4. O `overrides` sai quando a dependência direta corrigir. A PR que o cria diz isso, para ninguém esquecer.
