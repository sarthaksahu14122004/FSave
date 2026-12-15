import duckdb
import pandas as pd
import numpy as np
import os

PROCESSED_DIR = "d:/crick/data/processed"
RAW_DIR = "d:/crick/data/raw"
db_path = os.path.join(PROCESSED_DIR, "cricket.duckdb")

con = duckdb.connect(db_path)
print("Connected to DuckDB for Updated Phase 4: Value & Auction Model with 2025/2024 Data...")

# 1. Multi-League Calibration Bridge
bridge_query = """
WITH player_leagues AS (
    SELECT 
        d.league,
        d.batter AS player,
        count(*) AS balls_faced,
        sum(d.runs_batter) AS total_runs,
        round(sum(d.runs_batter) * 100.0 / count(*), 2) AS strike_rate
    FROM deliveries_enhanced d
    GROUP BY d.league, d.batter
    HAVING count(*) >= 60
),
pivoted AS (
    SELECT 
        p1.player,
        p1.strike_rate AS ipl_sr,
        p2.strike_rate AS t20i_sr,
        p1.balls_faced AS ipl_balls,
        p2.balls_faced AS t20i_balls
    FROM player_leagues p1
    JOIN player_leagues p2 ON p1.player = p2.player AND p1.league = 'IPL' AND p2.league = 'T20I'
)
SELECT 
    player,
    ipl_sr,
    t20i_sr,
    round(ipl_sr / NULLIF(t20i_sr, 0), 3) AS conversion_ratio,
    ipl_balls,
    t20i_balls
FROM pivoted;
"""
con.execute("CREATE OR REPLACE TABLE league_calibration_bridge AS " + bridge_query)

# 2. Re-compute VARP with latest deliveries
con.execute("""
CREATE OR REPLACE TABLE phase_venue_baselines AS
SELECT 
    phase,
    boundary_size,
    count(*) AS total_balls,
    round(avg(total_runs), 3) AS exp_runs_per_ball,
    round(avg(CASE WHEN wicket_kind IS NOT NULL AND wicket_kind != '' THEN 1.0 ELSE 0.0 END), 4) AS exp_wicket_prob
FROM deliveries_enhanced
GROUP BY phase, boundary_size;
""")

con.execute("""
CREATE OR REPLACE TABLE player_batting_varp AS
WITH ball_values AS (
    SELECT 
        d.batter AS player,
        d.league,
        d.season,
        count(*) AS balls_faced,
        sum(d.runs_batter) AS runs_scored,
        sum(CASE WHEN d.wicket_kind IS NOT NULL AND d.wicket_kind != '' AND d.player_out = d.batter THEN 1 ELSE 0 END) AS dismissals,
        sum(b.exp_runs_per_ball) AS exp_runs,
        sum(b.exp_wicket_prob) AS exp_wickets
    FROM deliveries_enhanced d
    JOIN phase_venue_baselines b ON d.phase = b.phase AND d.boundary_size = b.boundary_size
    GROUP BY d.batter, d.league, d.season
    HAVING count(*) >= 30
)
SELECT 
    player,
    sum(balls_faced) AS total_balls_faced,
    sum(runs_scored) AS total_runs_scored,
    sum(dismissals) AS total_dismissals,
    round(
        sum(runs_scored - exp_runs) 
        - sum(dismissals - exp_wickets) * 10.5 
        + sum(balls_faced) * 0.08,
        1
    ) AS batting_varp
FROM ball_values
GROUP BY player;
""")

con.execute("""
CREATE OR REPLACE TABLE player_bowling_varp AS
WITH ball_bowled_values AS (
    SELECT 
        d.bowler AS player,
        d.league,
        d.season,
        count(*) AS balls_bowled,
        sum(d.total_runs) AS runs_conceded,
        sum(CASE WHEN d.wicket_kind IS NOT NULL AND d.wicket_kind != '' AND d.wicket_kind != 'run out' THEN 1 ELSE 0 END) AS wickets_taken,
        sum(b.exp_runs_per_ball) AS exp_runs_conceded,
        sum(b.exp_wicket_prob) AS exp_wickets_conceded
    FROM deliveries_enhanced d
    JOIN phase_venue_baselines b ON d.phase = b.phase AND d.boundary_size = b.boundary_size
    GROUP BY d.bowler, d.league, d.season
    HAVING count(*) >= 30
)
SELECT 
    player,
    sum(balls_bowled) AS total_balls_bowled,
    sum(runs_conceded) AS total_runs_conceded,
    sum(wickets_taken) AS total_wickets_taken,
    round(
        sum(exp_runs_conceded - runs_conceded) 
        + sum(wickets_taken - exp_wickets_conceded) * 10.5 
        + sum(balls_bowled) * 0.08,
        1
    ) AS bowling_varp
FROM ball_bowled_values
GROUP BY player;
""")

con.execute("""
CREATE OR REPLACE TABLE player_total_varp AS
WITH all_p AS (
    SELECT player FROM player_batting_varp
    UNION
    SELECT player FROM player_bowling_varp
)
SELECT 
    p.player,
    COALESCE(b.batting_varp, 0.0) AS batting_varp,
    COALESCE(w.bowling_varp, 0.0) AS bowling_varp,
    round(COALESCE(b.batting_varp, 0.0) + COALESCE(w.bowling_varp, 0.0), 1) AS total_varp,
    COALESCE(b.total_balls_faced, 0) AS balls_faced,
    COALESCE(w.total_balls_bowled, 0) AS balls_bowled,
    COALESCE(b.total_runs_scored, 0) AS runs_scored,
    COALESCE(w.total_wickets_taken, 0) AS wickets_taken
FROM all_p p
LEFT JOIN player_batting_varp b ON p.player = b.player
LEFT JOIN player_bowling_varp w ON p.player = w.player;
""")

# 3. Standardize and combine all auctions (2025, 2024, 2022)
df_25 = pd.read_csv(os.path.join(RAW_DIR, "ipl_2025_auction.csv"))
df_25['auction_year'] = df_25['year']
df_25['player_name'] = df_25['player']
df_25['inflation_factor'] = 1.00 # 2025 purse ~ ₹120 Cr, base normalized
df_25['norm_price_cr'] = df_25['price_cr']

cols = ['player_name', 'auction_year', 'team', 'role', 'nationality', 'price_cr', 'inflation_factor', 'norm_price_cr']
df_all_auctions = df_25[cols].copy()

con.execute("CREATE OR REPLACE TABLE ipl_auctions_combined AS SELECT * FROM df_all_auctions")

# 4. Compute Valuation Results with smart player matching
con.execute("""
CREATE OR REPLACE TABLE auction_valuation_results AS
WITH matched_players AS (
    SELECT 
        a.player_name,
        a.auction_year,
        a.team,
        a.role,
        a.nationality,
        a.price_cr,
        a.norm_price_cr,
        v.total_varp,
        v.batting_varp,
        v.bowling_varp,
        v.balls_faced,
        v.balls_bowled
    FROM ipl_auctions_combined a
    JOIN player_total_varp v ON 
        LOWER(a.player_name) = LOWER(v.player)
        OR LOWER(a.player_name) LIKE '%' || LOWER(SPLIT_PART(v.player, ' ', -1))
        OR LOWER(v.player) LIKE '%' || LOWER(SPLIT_PART(a.player_name, ' ', -1))
        OR LOWER(v.player) LIKE '%' || LOWER(SPLIT_PART(a.player_name, ' ', 1)) || '%'
),
deduped AS (
    SELECT 
        player_name,
        auction_year,
        team,
        role,
        nationality,
        price_cr,
        norm_price_cr,
        max(total_varp) AS total_varp,
        max(batting_varp) AS batting_varp,
        max(bowling_varp) AS bowling_varp,
        max(balls_faced) AS balls_faced,
        max(balls_bowled) AS balls_bowled
    FROM matched_players
    GROUP BY player_name, auction_year, team, role, nationality, price_cr, norm_price_cr
)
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
    round(total_varp / NULLIF(norm_price_cr, 0), 2) AS price_efficiency,
    CASE 
        WHEN total_varp >= 15.0 AND norm_price_cr <= 5.0 THEN 'Undervalued (Steal)'
        WHEN total_varp >= 35.0 AND norm_price_cr > 5.0 THEN 'Elite Blue Chip'
        WHEN total_varp < 15.0 AND norm_price_cr > 8.0 THEN 'Overpriced (Avoid)'
        ELSE 'Fair Value'
    END AS valuation_category
FROM deduped;
""")

df_res = con.execute("SELECT * FROM auction_valuation_results").df()
print(f"Total matched auction valuation players: {len(df_res)}")
print(df_res['valuation_category'].value_counts())

df_res.to_csv("d:/crick/outputs/auction_valuation_results.csv", index=False)
con.close()
print("Auction model updated with latest 2025/2026 data!")
