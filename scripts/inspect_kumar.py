import duckdb

con = duckdb.connect("d:/crick/data/processed/cricket.duckdb")
print("=== bowl_defend_11_last_over with attempts >= 5 ===")
print(con.execute("SELECT player, attempts, successes, raw_pct, shrunk_pct, is_ranked FROM situation_player_metrics WHERE situation_id = 'bowl_defend_11_last_over' AND attempts >= 5 ORDER BY shrunk_pct DESC").df().to_string())

print("\n=== Explicit check: where is is_ranked = True across situations? ===")
print(con.execute("SELECT situation_id, COUNT(*) as ranked_cnt FROM situation_player_metrics WHERE is_ranked = TRUE GROUP BY situation_id").df().to_string())
