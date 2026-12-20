# ADR-0001: O banco guarda os campeonatos e o resultado bruto de cada etapa, no Supabase grátis

- Estado: aceito
- Data: 2026-12-19

## Contexto

O app é de leitura. O admin lança tudo pelo Table Editor do Supabase, sem login no app e sem tela de edição. O projeto
não tem verba, então é o plano grátis.

O rascunho deste ADR, na pasta de planejamento do dono, fixava 30 pilotos e 7 etapas: o peso e a Final eram gerados a
partir do número da etapa, e a posição ia de 1 a 30. O dono decidiu em 19/12/2026 que tudo isso é dado do admin:

- pode haver vários campeonatos, um deles marcado como o atual;
- cada campeonato tem os próprios pilotos e as próprias etapas;
- o admin informa a data e a hora, o peso de cada etapa e qual delas é a Final.

Os pontos e a classificação não são guardados. Eles são calculados no app (ADR-0003), com a regra do ADR-0008. Gravar
pontos no banco criaria uma segunda cópia da regra. O `round()` do Postgres em `double precision` arredonda o 0,5 para o
par, e a regra pede para cima: a mesma conta daria 52 no banco e 53 no app.

## Decisão

Postgres no Supabase, plano grátis, um projeto de produção e o Supabase local para desenvolver. Quatro tabelas no schema
`public`:

| Tabela | O que guarda |
|---|---|
| `championships` | Nome e se é o atual (`is_current`) |
| `drivers` | O piloto dentro de um campeonato: apelido, foto opcional e a ordem de sorteio |
| `stages` | A etapa de um campeonato: número, título, local, data e hora, situação, peso e se é a Final |
| `race_results` | Um piloto numa etapa: completou, posição, pole, volta mais rápida e o número do kart |

Nenhuma coluna de pontos e nenhuma view de classificação. A ausência numa etapa é a falta da linha.

### Campeonato

- Um índice único parcial em `is_current` garante um só campeonato atual. O admin troca o atual desmarcando um e
  marcando o outro.
- A marca, o logo e as cores não são dado do campeonato. Outros campeonatos são outras temporadas do mesmo grupo.

### Piloto

- Cadastro por campeonato: `championship_id` obrigatório. O mesmo amigo em 2027 e em 2028 são duas linhas. Não há tabela
  de inscrição.
- O apelido é único no campeonato. O app mostra só o apelido.
  - Atualizado em 20/12/2026 (DD-067): o piloto tem também o primeiro nome, em `first_name`. Os dois são opcionais, e
    pelo menos um existe. O app mostra "Apelido (Nome)", só o apelido ou só o nome. O sobrenome nunca entra.
- `draw_order` é opcional e único no campeonato quando preenchido. Ele só é usado no último critério de desempate.
- `photo_path` é opcional e aponta para um arquivo do bucket de fotos. Foto só entra com o ok da pessoa.
- Não há coluna de piloto ativo. Quem sai continua na classificação com os pontos já feitos e conta 0 nas etapas
  seguintes, porque não tem linha nelas.

### Etapa

- `stage_number` a partir de 1, único no campeonato. Sem teto.
- `starts_at` é `timestamptz` e pode ficar vazio. A tela mostra "Data a definir".
- `status` é `upcoming`, `finished` ou `cancelled`. Só a etapa `finished` conta na apuração. A `cancelled` fica na lista
  com o selo "Cancelada".
- `weight` é `numeric(2,1)`, obrigatório, com padrão 1,0 e valor de 0,1 a 5,0.
- `is_final` marca a Final. Um índice único parcial deixa no máximo uma por campeonato, em qualquer posição. O
  campeonato pode não ter Final.

### Resultado

- `championship_id` obrigatório, com chave estrangeira composta para o piloto e para a etapa do mesmo campeonato. Isso
  impede, só com constraint e sem trigger, lançar um piloto de 2027 numa etapa de 2028.
- O admin lança só os pilotos do campeonato. Se alguém de fora correu junto, ele reordena as posições entre os pilotos
  do campeonato.
- `finish_position` a partir de 1, sem teto.
- `kart_number` é opcional, de 1 a 999, e único na etapa quando preenchido. O kart muda de etapa para etapa, por isso
  mora no resultado e não no piloto.
- A integridade fica no banco, porque o Table Editor não valida:
  - uma linha por piloto e etapa;
  - posição única na etapa;
  - uma pole e uma volta mais rápida por etapa;
  - volta mais rápida só para quem completou;
  - posição vazia se, e só se, o piloto não completou.

### Em todas as tabelas

- Toda chave estrangeira é `on delete restrict`. Apagar um campeonato pelo painel não leva as etapas e os resultados
  junto sem aviso.
- `created_at` e `updated_at`, com trigger para o `updated_at`.
- RLS ligada na migration que cria a tabela, com política só de leitura para `anon` e `authenticated`, sem filtro.
  Nenhuma política de escrita (`.claude/rules/supabase.md`).

### Fotos

- Bucket `driver-photos` no Storage do Supabase, público, criado por migration.
- Leitura pela URL pública. Nenhuma política de escrita para `anon` em `storage.objects`: só o admin envia, pelo painel.
- O bucket aceita só imagem (`image/jpeg`, `image/png` e `image/webp`), com limite de tamanho por arquivo.

### A hora da etapa

O Brasil não tem horário de verão desde 2019, então a hora de São Paulo é sempre `-03:00`. O guia do admin manda digitar
a hora com o fuso, como `2027-01-16 18:00-03`, e assim ela fica certa qualquer que seja o fuso da sessão do banco. A
tarefa do banco confere no Studio local o que acontece quando a hora é digitada sem o fuso, e o guia do admin diz o que
foi medido.

## Alternativas descartadas

- **Peso e Final gerados a partir do número da etapa**, como no rascunho: fixam 7 etapas e os pesos de 2027.
- **Tabelas genéricas `rules` e `scores`, com pontos gravados**: duplicam a regra e não representam a bateria.
- **View SQL que calcula a classificação**: segunda implementação da regra, com o arredondamento diferente.
- **Piloto global com inscrição por campeonato**: evita repetir o apelido, mas dá ao admin três tabelas para cuidar a
  cada etapa.
- **Peso com duas casas decimais**: nenhum peso de 2027 precisa delas, e a conta exata fica mais simples com uma casa.
- **`on delete cascade`**: um clique errado no painel apaga a temporada.

## Consequências

- Corrigir um resultado é editar uma linha. A classificação se recalcula no app.
- O admin lança os resultados de uma etapa com calma e só depois marca a etapa como `finished`. Até lá, nada aparece na
  classificação.
- O admin preenche o `championship_id` em cada linha de resultado. É um campo a mais por linha.
- O que o admin precisa saber para não errar (o fuso na hora, marcar a etapa como `finished`, reordenar as posições) vai
  para o guia do admin no README.
- O projeto grátis pausa depois de dias sem requisição. Um workflow de keep-alive faz uma leitura periódica (Fase 1).
- Mudar o esquema é uma migration nova, com os testes pgTAP e os tipos gerados de novo.
