import duckdb
import pandas as pd
import os

db_path = "d:/crick/data/processed/cricket.duckdb"
con = duckdb.connect(db_path)

query = """
WITH innings_scores AS (
    SELECT 
        match_id,
        venue,
        innings,
        sum(total_runs) AS innings_runs
    FROM unified_ball_by_ball
    WHERE innings IN (1, 2)
    GROUP BY match_id, venue, innings
),
first_innings AS (
    SELECT 
        venue,
        count(DISTINCT match_id) AS total_matches,
        round(avg(innings_runs), 1) AS avg_first_innings_score
    FROM innings_scores
    WHERE innings = 1
    GROUP BY venue
),
match_winners AS (
    SELECT 
        m.match_id,
        m.venue,
        m.winner,
        m.toss_decision,
        CASE 
            WHEN m.winner_wickets > 0 THEN 1 
            ELSE 0 
        END AS chasing_won
    FROM raw_match_info m
    WHERE m.winner IS NOT NULL AND m.winner != ''
),
venue_chasing AS (
    SELECT 
        venue,
        round(avg(chasing_won) * 100, 1) AS chasing_win_pct
    FROM match_winners
    GROUP BY venue
)
SELECT 
    f.venue,
    f.total_matches,
    f.avg_first_innings_score,
    COALESCE(c.chasing_win_pct, 50.0) AS chasing_win_pct,
    CASE 
        WHEN f.venue LIKE '%Wankhede%' OR f.venue LIKE '%Chinnaswamy%' OR f.venue LIKE '%Sharjah%' THEN 'small'
        WHEN f.venue LIKE '%Melbourne%' OR f.venue LIKE '%Sydney%' OR f.venue LIKE '%Optus%' OR f.venue LIKE '%Perth%' THEN 'large'
        ELSE 'medium'
    END AS boundary_size_suggested,
    '' AS boundary_size_manual
FROM first_innings f
LEFT JOIN venue_chasing c ON f.venue = c.venue
ORDER BY f.total_matches DESC
LIMIT 40
"""

df_venues = con.execute(query).df()
output_path = "d:/crick/data/processed/venue_lookup.csv"
df_venues.to_csv(output_path, index=False)
print(f"Top 40 venues saved to {output_path}")
print(df_venues.head(10))

con.close()
