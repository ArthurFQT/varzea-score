-- Dois PUT concorrentes em /draws/:id/teams duplicavam a escalação inteira:
-- updateTeamsForDraw lê os times existentes e só então decide entre UPDATE e
-- INSERT, e nada entre a leitura e a escrita impedia que a segunda chamada
-- lesse o mesmo "não existe" da primeira. Um sorteio de 4 times virou 8,
-- criados com 10 ms de diferença e a mesma ordem.
--
-- A restrição transforma a corrida em erro de banco em vez de dado duplicado.
-- Antes dela, remove as duplicatas existentes mantendo a mais antiga de cada
-- posição. Só sobra o que nenhuma partida referencia; se alguma referenciasse,
-- este DELETE falharia pela FK em vez de apagar histórico em silêncio.
DELETE FROM "teams" t
USING (
  SELECT id, row_number() OVER (PARTITION BY draw_event_id, sort_order ORDER BY created_at, id) AS rn
  FROM "teams"
) ranked
WHERE t.id = ranked.id AND ranked.rn > 1;--> statement-breakpoint
ALTER TABLE "teams" ADD CONSTRAINT "teams_draw_event_id_sort_order_unique" UNIQUE ("draw_event_id", "sort_order");
