-- Dois PUT concorrentes em /draws/:id/teams duplicavam a escalação inteira:
-- updateTeamsForDraw lê os times existentes e só então decide entre UPDATE e
-- INSERT, e nada entre a leitura e a escrita impedia que a segunda chamada
-- lesse o mesmo "não existe" da primeira. Um sorteio de 4 times virou 8,
-- criados com 10 ms de diferença e a mesma ordem.
--
-- A restrição transforma a corrida em erro de banco em vez de dado duplicado.
-- Antes dela, é preciso remover as duplicatas que já existem — e aí a escolha
-- de qual linha fica importa mais do que parece: `team_players` cascateia, e
-- `tournaments.team_ids` é text[] sem chave estrangeira. Apagar a linha errada
-- apaga a escalação em silêncio, ou deixa um torneio apontando para um time
-- que não existe mais, e o bracket encolhe sozinho na tela.
--
-- Então a ordem de preferência é: a linha que algum torneio referencia, depois
-- a que tem mais jogadores, depois a mais recente. Tudo num bloco só para ser
-- uma transação: se mesmo assim sobrar referência órfã, nada é aplicado.
DO $$
DECLARE
  termo_torneio text := '';
  tem_torneios boolean := to_regclass('public.tournaments') IS NOT NULL;
  consulta_orfaos constant text :=
    'SELECT count(*) FROM tournaments tt, unnest(tt.team_ids) AS tid'
    ' WHERE NOT EXISTS (SELECT 1 FROM teams t WHERE t.id::text = tid)';
  orfaos_antes integer := 0;
  orfaos_depois integer := 0;
BEGIN
  -- O termo só entra se a tabela existir: citar `tournaments` numa consulta
  -- que o Postgres vai planejar quebra na hora do plano, não no IF.
  IF tem_torneios THEN
    EXECUTE consulta_orfaos INTO orfaos_antes;
    termo_torneio := '(EXISTS (SELECT 1 FROM tournaments tt WHERE t.id::text = ANY (tt.team_ids))) DESC,';
  END IF;

  EXECUTE format($sql$
    DELETE FROM teams
    WHERE id IN (
      SELECT id FROM (
        SELECT
          t.id,
          row_number() OVER (
            PARTITION BY t.draw_event_id, t.sort_order
            ORDER BY %s
                     (SELECT count(*) FROM team_players tp WHERE tp.team_id = t.id) DESC,
                     t.created_at DESC,
                     t.id
          ) AS rn
        FROM teams t
      ) ranked
      WHERE rn > 1
    )
  $sql$, termo_torneio);

  -- Só o que ESTE dedupe quebrar conta. Referência pendurada já existia antes
  -- (sorteio apagado leva os times junto por cascata) e não é problema daqui.
  IF tem_torneios THEN
    EXECUTE consulta_orfaos INTO orfaos_depois;

    IF orfaos_depois > orfaos_antes THEN
      RAISE EXCEPTION
        'dedupe quebraria % referencia(s) de torneio; nada foi aplicado',
        orfaos_depois - orfaos_antes;
    END IF;
  END IF;
END $$;--> statement-breakpoint
ALTER TABLE "teams" ADD CONSTRAINT "teams_draw_event_id_sort_order_unique" UNIQUE ("draw_event_id", "sort_order");
