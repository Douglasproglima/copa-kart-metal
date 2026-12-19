# Estado do projeto

Atualizado em 19/12/2026 pelo Orquestrador, depois do merge da PR #18.

Este arquivo é a fonte para retomar o trabalho. A memória de cada sessão é só um atalho.

## Agora

- **Fase atual:** Fase 0, o esqueleto publicado. Meta: 23/12/2026. Prazo da v1.0, com as quatro telas no ar: antes de
  10/01/2027.
- **Feito na Fase 0:** a T0.1, o monorepo (#9), e a T0.4, a tela vazia publicável (#15).
- **Plano pronto:** Fases 0, 1 e 2. A arquitetura está no ADR-0010 e no `.claude/rules/arquitetura.md` (#16).
- **Depois da v1.0:** a Fase 4, o estudo da integração com o Kartódromo de Betim (DD-034).
- **Última release:** nenhuma. A primeira será a `v0.1.0`, no fim da Fase 0.

## As sessões

| Sessão | Papel |
|---|---|
| `PLANEJADOR-KART-METAL-1.0` | O plano, os ADRs e o `.claude/` |
| `DESENVOLVEDOR-KART-METAL-1.0` | O app, o `packages/shared` e o banco local |
| `DESENVOLVEDOR-2-KART-METAL-1.0` | O mesmo papel. Ainda não aberta |
| `DEVOPS-KART-METAL` | O deploy e a integração: `.github/`, Pages, Supabase de produção e keep-alive (DD-039) |
| `ORQUESTRADOR-KART-METAL-1.0` | A auditoria, o merge, o GitHub, a fila e este arquivo |

## Em andamento

| Tarefa | Sessão | Branch | PR |
|---|---|---|---|
| T0.2, o Supabase local | Desenvolvedor | a criar | ainda não aberta |
| O plano do deploy (`docs/plano/deploy.md`, com o rascunho do ADR-0011) | DevOps | a criar | ainda não aberta |

## Próximo passo de cada sessão

- **Desenvolvedor:** a T0.2. Depois a T1.0, as regras de arquitetura no lint, e então a T1.1 e a T1.2.
- **DevOps:** o plano do deploy. Depois a T0.5 (Pages), a T0.3 (CI, depois da T0.2), a T1.3 e a T1.4. O job e2e do CI
  que a T2.1 previa também é dele.
- **Planejador:** registrar o ADR-0011 depois do merge do plano do deploy.
- **Orquestrador:** auditar a T0.2 e o plano do deploy. Depois da T0.3, ligar os checks do CI nos rulesets.

## Bloqueios

Nenhum.

## O que espera o dono

- Liberar a `DEVOPS-KART-METAL` na conversa dela para começar o plano do deploy.
- Revisar o plano do deploy, que traz a trava para a produção do Supabase e a lista dos secrets.
- Criar o projeto de produção no Supabase e os secrets, com os nomes que o plano do deploy listar.
- O texto dos Créditos do README, na T0.6.
- O ok da release `v0.1.0`, por volta de 23/12.

## Ambiente

| O quê | Estado |
|---|---|
| Versão do Node | 26 (LTS) |
| Branches | `develop` (padrão, só squash) e `main` (produção), protegidas por ruleset, sem bypass |
| Segurança do repositório | Secret scanning com push protection e alertas do Dependabot ligados |
| CI | não existe ainda (T0.3) |
| GitHub Pages | não publicado ainda (T0.5) |
| Projeto de produção no Supabase | não criado |
| Keep-alive | não existe ainda (T1.4) |
| Disco C: | 51 GB livres em 19/12/2026, sem sobra de worktree |
