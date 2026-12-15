import os
import duckdb
import pandas as pd

RAW_DIR = "d:/crick/data/raw"
PROCESSED_DIR = "d:/crick/data/processed"
os.makedirs(PROCESSED_DIR, exist_ok=True)
db_path = os.path.join(PROCESSED_DIR, "cricket.duckdb")

con = duckdb.connect(db_path)
print("Connecting to DuckDB at:", db_path)

# 1. Load Match Info
match_info_parquet = os.path.join(RAW_DIR, "match_info.parquet")
con.execute(f"CREATE OR REPLACE TABLE raw_match_info AS SELECT * FROM read_parquet('{match_info_parquet}')")
match_count = con.execute("SELECT count(*) FROM raw_match_info").fetchone()[0]
print(f"Loaded raw_match_info: {match_count:,} matches")

# 2. Load People Register
people_parquet = os.path.join(RAW_DIR, "people.parquet")
con.execute(f"CREATE OR REPLACE TABLE raw_people AS SELECT * FROM read_parquet('{people_parquet}')")
people_count = con.execute("SELECT count(*) FROM raw_people").fetchone()[0]
print(f"Loaded raw_people register: {people_count:,} players")

# 3. Load IPL Deliveries
ipl_parquet = os.path.join(RAW_DIR, "ball_by_ball_ipl.parquet")
con.execute(f"CREATE OR REPLACE TABLE raw_deliveries_ipl AS SELECT * FROM read_parquet('{ipl_parquet}')")
ipl_count = con.execute("SELECT count(*) FROM raw_deliveries_ipl").fetchone()[0]
print(f"Loaded raw_deliveries_ipl: {ipl_count:,} deliveries")

# 4. Load T20I Deliveries
t20_parquet = os.path.join(RAW_DIR, "ball_by_ball_t20_men.parquet")
con.execute(f"CREATE OR REPLACE TABLE raw_deliveries_t20i AS SELECT * FROM read_parquet('{t20_parquet}')")
t20_count = con.execute("SELECT count(*) FROM raw_deliveries_t20i").fetchone()[0]
print(f"Loaded raw_deliveries_t20i: {t20_count:,} deliveries")

# 5. Build Unified Ball-by-Ball View / Table
# Required fields: match_id, league, season, date, venue, city, innings, over, ball, batter, bowler, non_striker, runs_batter, extras, total_runs, wicket_kind, player_out, batting_team, bowling_team, toss info
print("\nCreating unified deliveries table...")
con.execute("""
CREATE OR REPLACE TABLE unified_ball_by_ball AS
SELECT 
    d.match_id,
    'IPL' AS league,
    d.season,
    d.start_date AS date,
    d.venue,
    m.city,
    d.innings,
    d.over_no AS over,
    d.delivery_in_over AS ball,
    d.striker AS batter,
    d.bowler,
    d.non_striker,
    d.runs_off_bat AS runs_batter,
    d.extras,
    (d.runs_off_bat + d.extras) AS total_runs,
    d.wicket_type AS wicket_kind,
    d.player_dismissed AS player_out,
    d.batting_team,
    d.bowling_team,
    m.toss_winner,
    m.toss_decision,
    CASE 
        WHEN LOWER(COALESCE(m.city, '')) LIKE '%night%' OR d.venue LIKE '%(D/N)%' THEN 'Day/Night'
        ELSE 'Regular'
    END AS day_night
FROM raw_deliveries_ipl d
LEFT JOIN raw_match_info m ON d.match_id = m.match_id

UNION ALL

SELECT 
    d.match_id,
    'T20I' AS league,
    d.season,
    d.start_date AS date,
    d.venue,
    m.city,
    d.innings,
    d.over_no AS over,
    d.delivery_in_over AS ball,
    d.striker AS batter,
    d.bowler,
    d.non_striker,
    d.runs_off_bat AS runs_batter,
    d.extras,
    (d.runs_off_bat + d.extras) AS total_runs,
    d.wicket_type AS wicket_kind,
    d.player_dismissed AS player_out,
    d.batting_team,
    d.bowling_team,
    m.toss_winner,
    m.toss_decision,
    'Regular' AS day_night
FROM raw_deliveries_t20i d
LEFT JOIN raw_match_info m ON d.match_id = m.match_id
""")

unified_count = con.execute("SELECT count(*) FROM unified_ball_by_ball").fetchone()[0]
print(f"Total unified ball-by-ball deliveries: {unified_count:,}")

# 6. Player Identity Cross-Matching Report
print("\nMapping player identities with Cricsheet people register...")
unmatched_query = """
WITH all_players AS (
    SELECT DISTINCT batter AS player_name FROM unified_ball_by_ball
    UNION
    SELECT DISTINCT bowler AS player_name FROM unified_ball_by_ball
)
SELECT 
    p.player_name,
    r.identifier AS cricsheet_id,
    r.unique_name
FROM all_players p
LEFT JOIN raw_people r ON p.player_name = r.name OR p.player_name = r.unique_name
"""
con.execute(f"CREATE OR REPLACE TABLE player_mapping AS {unmatched_query}")

total_players = con.execute("SELECT count(*) FROM player_mapping").fetchone()[0]
matched_players = con.execute("SELECT count(*) FROM player_mapping WHERE cricsheet_id IS NOT NULL").fetchone()[0]
unmatched_players = total_players - matched_players
match_rate = round((matched_players / total_players) * 100, 2)

print(f"Total Unique Players in Dataset: {total_players:,}")
print(f"Successfully Matched with Register: {matched_players:,} ({match_rate}%)")
print(f"Unmatched Players: {unmatched_players:,}")

# Show sample unmatched
if unmatched_players > 0:
    sample_unmatched = con.execute("SELECT player_name FROM player_mapping WHERE cricsheet_id IS NULL LIMIT 5").fetchall()
    print("Sample Unmatched names:", [u[0] for u in sample_unmatched])

# 7. Data Quality Metrics
print("\n=== DATA QUALITY SUMMARY ===")
league_counts = con.execute("SELECT league, count(*) AS balls, count(DISTINCT match_id) AS matches FROM unified_ball_by_ball GROUP BY league").fetchall()
for row in league_counts:
    print(f"League: {row[0]} | Balls: {row[1]:,} | Matches: {row[2]:,}")

null_checks = con.execute("""
SELECT 
    sum(CASE WHEN batter IS NULL THEN 1 ELSE 0 END) AS null_batters,
    sum(CASE WHEN bowler IS NULL THEN 1 ELSE 0 END) AS null_bowlers,
    sum(CASE WHEN total_runs IS NULL THEN 1 ELSE 0 END) AS null_runs,
    sum(CASE WHEN venue IS NULL THEN 1 ELSE 0 END) AS null_venues
FROM unified_ball_by_ball
""").fetchone()
print(f"Null Values: Batters={null_checks[0]}, Bowlers={null_checks[1]}, Runs={null_checks[2]}, Venues={null_checks[3]}")

# Export sample quality report to CSV
quality_df = pd.DataFrame(league_counts, columns=['League', 'Balls', 'Matches'])
quality_df.to_csv("d:/crick/outputs/phase1_quality_summary.csv", index=False)
print("Saved d:/crick/outputs/phase1_quality_summary.csv")

con.close()
print("\nDuckDB pipeline complete!")
