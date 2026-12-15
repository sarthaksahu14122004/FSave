import duckdb
import json
import pandas as pd

db_path = "d:/crick/data/processed/cricket.duckdb"
con = duckdb.connect(db_path)

# 1. Situation Leaderboards (Top 10 players per situation)
sit_df = con.execute("""
SELECT 
    situation_id,
    situation_name,
    situation_type,
    player,
    attempts,
    successes,
    raw_pct,
    shrunk_pct,
    wilson_ci_lower,
    wilson_ci_upper,
    travel_gap,
    team_win_pct,
    is_ranked
FROM situation_player_metrics
WHERE attempts >= 5
ORDER BY situation_id, shrunk_pct DESC
""").df()

situations_data = {}
for sit_id in sit_df['situation_id'].unique():
    subset = sit_df[sit_df['situation_id'] == sit_id].head(15)
    situations_data[sit_id] = subset.to_dict(orient="records")

# 2. Auction Valuation Scatter Data (Top 120 players across categories)
auc_df = con.execute("""
SELECT 
    player_name,
    auction_year,
    team,
    role,
    nationality,
    price_cr,
    norm_price_cr,
    total_varp,
    batting_varp,
    bowling_varp,
    price_efficiency,
    valuation_category
FROM auction_valuation_results
WHERE price_cr > 0 AND (total_varp > 5.0 OR norm_price_cr >= 4.0)
ORDER BY norm_price_cr DESC
LIMIT 120
""").df()
auction_data = auc_df.to_dict(orient="records")

# 3. All-time highest VARP top players for carousel & profiles
varp_df = con.execute("""
SELECT 
    player,
    batting_varp,
    bowling_varp,
    total_varp,
    balls_faced,
    balls_bowled,
    runs_scored,
    wickets_taken
FROM player_total_varp
ORDER BY total_varp DESC
LIMIT 30
""").df()
varp_data = varp_df.to_dict(orient="records")

# 4. Situation Baselines
base_df = con.execute("SELECT * FROM situation_baselines").df()
baselines_data = base_df.to_dict(orient="records")

app_data = {
    "situations": situations_data,
    "baselines": baselines_data,
    "auction": auction_data,
    "top_varp_players": varp_data
}

with open("d:/crick/outputs/app_data.json", "w") as f:
    json.dump(app_data, f, indent=2)

print(f"Exported app_data.json ({len(app_data['auction'])} auction items, {len(app_data['situations'])} situation groups)")
con.close()
