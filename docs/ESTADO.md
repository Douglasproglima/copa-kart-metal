# Estado do projeto

Atualizado em 19/12/2026 pelo Orquestrador, depois do merge da PR #27.

Este arquivo é a fonte para retomar o trabalho. A memória de cada sessão é só um atalho.

## Agora

- **Fase atual:** Fase 0 quase fechada e Fase 1 começando. O dono quer tentar a v1.0 ainda em 19/12/2026. O prazo
  firme é antes de 10/01/2027.
- **Feito na Fase 0:** T0.1 (#9), T0.2 (#24) e T0.4 (#15). A T0.5 (#26) está na develop, e o item só fecha com a
  `v0.1.0` no ar.
- **Plano pronto:** Fases 0, 1, 2 e 3, o deploy (`docs/plano/deploy.md`) e os ADRs 0001 a 0011 (o 0009 não existe).
- **Última release:** nenhuma.

## As sessões

| Sessão | Papel |
|---|---|
| `PLANEJADOR-KART-METAL-1.0` | O plano, os ADRs e o `.claude/` |
| `DESENVOLVEDOR-KART-METAL-1.0` | O app, o `packages/shared` e o banco local |
| `DESENVELVEDOR-AUXILIAR-KART-METAL-1.0` | O segundo Desenvolvedor, com essa grafia, aberto pelo dono em 19/12 |
| `DEVOPS-KART-METAL` | O deploy e a integração: `.github/`, Pages, Supabase de produção e keep-alive (DD-039) |
| `ORQUESTRADOR-KART-METAL-1.0` | A auditoria, o merge, o GitHub, a fila e este arquivo |

## Em andamento

| Tarefa | Sessão | PR |
|---|---|---|
| T1.0, as regras de arquitetura no lint e na cobertura | Desenvolvedor | ainda não aberta |
| T1.1, o esquema com campeonatos | Auxiliar, depois do ok do dono ao papel | ainda não aberta |
| T0.3, o CI, o Dependabot e o template da PR | DevOps | ainda não aberta |

## O caminho até a v1.0

1. T1.0 e T1.1 em paralelo, e a T0.3.
2. T0.6, o README da Fase 0, e a release `v0.1.0`, que prova o `deploy.yml`.
3. T1.2, a apuração. T1.3, o job `migrations`. T1.4, o keep-alive. T1.5, o guia do admin.
4. Release `v0.2.0`, que leva o esquema à produção, com a aprovação do dono no Environment `supabase-production`.
5. T2.1 e T2.2, depois as quatro telas em duas trilhas, a T2.7 no aparelho com o dono e a T2.8.
6. Release `v1.0.0`.

## Bloqueios

Nenhum.

## O que espera o dono

- Confirmar o papel da `DESENVELVEDOR-AUXILIAR-KART-METAL-1.0` na conversa dela.
- O texto dos Créditos do README, na T0.6.
- O ok de cada release: `v0.1.0`, `v0.2.0` e `v1.0.0`.
- Na T1.3: o secret `SUPABASE_DB_URL` no Environment `supabase-production`, as variáveis `SUPABASE_URL` e
  `SUPABASE_PUBLISHABLE_KEY`, e conferir se o projeto pausou (A-012).
- Na T2.7: o roteiro no Android e no iPhone.
- Até 11/01/2027: o horário da tomada de tempo e a volta mais rápida do DC (Fase 3, "A confirmar").

## Ambiente

| O quê | Estado |
|---|---|
| Versão do Node | 26 (LTS) |
| Branches | `develop` (padrão, só squash) e `main` (produção), protegidas por ruleset, sem bypass |
| Segurança do repositório | Secret scanning com push protection e alertas do Dependabot ligados |
| Actions | Só actions do GitHub, fixadas por SHA, permissão padrão de leitura |
| CI | não existe ainda (T0.3). Depois dela, os oito checks entram nos rulesets |
| GitHub Pages | ligado, com a fonte "GitHub Actions", publicado só da `main`. Nada no ar ainda |
| Environment `supabase-production` | criado, com o dono como revisor e só a `main`. Sem o secret ainda |
| Projeto de produção no Supabase | criado em 19/12, vazio, com a integração nativa do GitHub desconectada (DD-044) |
| Banco local | portas 15320 a 15323, por causa de uma faixa reservada do Windows |
| Keep-alive | não existe ainda (T1.4) |
