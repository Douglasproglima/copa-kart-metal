# Estado do projeto

Atualizado em 19/12/2026 pelo Orquestrador, depois do merge da PR #5.

Este arquivo é a fonte para retomar o trabalho. A memória de cada sessão é só um atalho.

## Agora

- **Fase atual:** Fase 0, o esqueleto publicado. Meta: 23/12/2026.
- **Plano pronto:** Fase 0 e Fase 1, com os ADRs 0001, 0003 e 0008. A Fase 2 ainda vai ser planejada.
- **Última release:** nenhuma. A primeira será a `v0.1.0`, no fim da Fase 0.

## Em andamento

| Tarefa | Sessão | Branch | PR |
|---|---|---|---|
| T0.1, o monorepo | Desenvolvedor | `chore/monorepo` | ainda não aberta |
| D2a, o prompt inicial e os ADRs 0002, 0004 a 0007 | Planejador | a criar | ainda não aberta |

## Próximo passo de cada sessão

- **Desenvolvedor:** terminar a T0.1. Depois, a T0.4.
- **Desenvolvedor 2:** a T0.2, depois do merge da T0.1. A sessão ainda não foi aberta.
- **Planejador:** a D2a, depois a D3, a D4 (que inclui as duas linhas do `CLAUDE.md` aprovadas pelo dono) e o plano da
  Fase 2.
- **Orquestrador:** auditar a T0.1 e dividir a T0.2 e a T0.4 entre as duas sessões de desenvolvimento.

## Bloqueios

Nenhum.

## O que espera o dono

- Abrir a sessão `DESENVOLVEDOR-2-KART-METAL-1.0`, no modo bypass.
- Criar o projeto de produção no Supabase, até o fim da Fase 0.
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
