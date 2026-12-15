import duckdb
import os
import pandas as pd

PROCESSED_DIR = "d:/crick/data/processed"
db_path = os.path.join(PROCESSED_DIR, "cricket.duckdb")
venue_lookup_path = os.path.join(PROCESSED_DIR, "venue_lookup.csv")

con = duckdb.connect(db_path)
print("Connected to DuckDB for Phase 2 Feature Engineering...")

# 1. Load Venue Lookup Table
con.execute(f"CREATE OR REPLACE TABLE venue_lookup AS SELECT * FROM read_csv_auto('{venue_lookup_path}')")
print("Loaded venue_lookup into DuckDB.")

# 2. Compute League-Season Team Win Rates and Rank Top 4 Teams
print("\nComputing league-season team win percentages for Opposition Strength...")
con.execute("""
CREATE OR REPLACE TABLE team_season_ranks AS
WITH match_teams AS (
    SELECT 
        m.match_id,
        d.league,
        d.season,
        m.team1,
        m.team2,
        m.winner
    FROM raw_match_info m
    JOIN (SELECT DISTINCT match_id, league, season FROM unified_ball_by_ball) d ON m.match_id = d.match_id
    WHERE m.winner IS NOT NULL AND m.winner != ''
),
team_stats AS (
    SELECT 
        league,
        season,
        team,
        count(*) AS total_matches,
        sum(CASE WHEN winner = team THEN 1 ELSE 0 END) AS wins
    FROM (
        SELECT league, season, team1 AS team, winner FROM match_teams
        UNION ALL
        SELECT league, season, team2 AS team, winner FROM match_teams
    )
    GROUP BY league, season, team
    HAVING count(*) >= 3
),
team_win_pcts AS (
    SELECT 
        league,
        season,
        team,
        total_matches,
        wins,
        round(wins * 100.0 / total_matches, 2) AS win_pct,
        ROW_NUMBER() OVER (PARTITION BY league, season ORDER BY (wins * 1.0 / total_matches) DESC, wins DESC) AS team_rank
    FROM team_stats
)
SELECT 
    league,
    season,
    team,
    total_matches,
    wins,
    win_pct,
    team_rank,
    CASE WHEN team_rank <= 4 THEN 1 ELSE 0 END AS is_top4
FROM team_win_pcts;
""")

top4_count = con.execute("SELECT count(*) FROM team_season_ranks WHERE is_top4 = 1").fetchone()[0]
print(f"Computed {top4_count} top-4 team season assignments.")

# 3. Compute Innings 1 Totals for Target calculation in Innings 2
print("\nComputing target scores for all matches...")
con.execute("""
CREATE OR REPLACE TABLE match_targets AS
WITH inn1_totals AS (
    SELECT 
        match_id,
        sum(total_runs) AS inn1_runs
    FROM unified_ball_by_ball
    WHERE innings = 1
    GROUP BY match_id
)
SELECT 
    m.match_id,
    COALESCE(
        CASE 
            WHEN m.target_runs IS NOT NULL AND m.target_runs > 0 THEN m.target_runs 
            ELSE i.inn1_runs + 1 
        END,
        160
    ) AS target_runs
FROM raw_match_info m
LEFT JOIN inn1_totals i ON m.match_id = i.match_id;
""")

# 4. Build Enhanced Deliveries Table with All State Variables & Conditions
print("\nComputing ball-by-ball match state, phases, conditions, and opposition strength...")
con.execute("""
CREATE OR REPLACE TABLE deliveries_enhanced AS
WITH delivery_base AS (
    SELECT 
        u.*,
        -- Detect legal delivery (wides and noballs do not advance legal ball count)
        CASE 
            WHEN (d.wides IS NULL OR d.wides = 0) AND (d.noballs IS NULL OR d.noballs = 0) THEN 1 
            ELSE 0 
        END AS is_legal_ball,
        -- Detect wicket
        CASE 
            WHEN u.wicket_kind IS NOT NULL AND u.wicket_kind != '' AND u.wicket_kind != 'retired hurt' THEN 1 
            ELSE 0 
        END AS is_wicket
    FROM unified_ball_by_ball u
    LEFT JOIN (
        SELECT match_id, innings, over_no, delivery_in_over, wides, noballs 
        FROM raw_deliveries_ipl
        UNION ALL
        SELECT match_id, innings, over_no, delivery_in_over, wides, noballs 
        FROM raw_deliveries_t20i
    ) d ON u.match_id = d.match_id 
        AND u.innings = d.innings 
        AND u.over = d.over_no 
        AND u.ball = d.delivery_in_over
),
cumulative_state AS (
    SELECT 
        b.*,
        t.target_runs AS target,
        -- Cumulative legal balls bowled in this innings up to this ball
        sum(b.is_legal_ball) OVER (
            PARTITION BY b.match_id, b.innings 
            ORDER BY b.over, b.ball 
            ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
        ) AS legal_balls_bowled,
        -- Cumulative runs scored in this innings up to this ball
        sum(b.total_runs) OVER (
            PARTITION BY b.match_id, b.innings 
            ORDER BY b.over, b.ball 
            ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
        ) AS runs_scored_so_far,
        -- Cumulative wickets fallen in this innings up to this ball
        sum(b.is_wicket) OVER (
            PARTITION BY b.match_id, b.innings 
            ORDER BY b.over, b.ball 
            ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
        ) AS wickets_fallen
    FROM delivery_base b
    LEFT JOIN match_targets t ON b.match_id = t.match_id
)
SELECT 
    c.match_id,
    c.league,
    c.season,
    c.date,
    c.venue,
    c.city,
    c.innings,
    c.over,
    c.ball,
    c.batter,
    c.bowler,
    c.non_striker,
    c.runs_batter,
    c.extras,
    c.total_runs,
    c.wicket_kind,
    c.player_out,
    c.batting_team,
    c.bowling_team,
    c.toss_winner,
    c.toss_decision,
    c.day_night,

    -- Phase Tag
    CASE 
        WHEN c.over <= 5 THEN 'Powerplay'
        WHEN c.over <= 14 THEN 'Middle'
        ELSE 'Death'
    END AS phase,

    -- Innings 1 Metrics
    CASE 
        WHEN c.innings = 1 AND c.legal_balls_bowled > 0 
        THEN round((c.runs_scored_so_far * 6.0) / c.legal_balls_bowled, 2)
        ELSE NULL 
    END AS current_run_rate,

    -- Innings 2 State Machine Metrics
    CASE WHEN c.innings = 2 THEN c.target ELSE NULL END AS target,
    c.runs_scored_so_far,
    CASE 
        WHEN c.innings = 2 THEN GREATEST(0, c.target - c.runs_scored_so_far)
        ELSE NULL 
    END AS runs_required,
    CASE 
        WHEN c.innings = 2 THEN GREATEST(0, 120 - c.legal_balls_bowled)
        ELSE GREATEST(0, 120 - c.legal_balls_bowled)
    END AS balls_remaining,
    GREATEST(0, 10 - c.wickets_fallen) AS wickets_in_hand,
    CASE 
        WHEN c.innings = 2 AND (120 - c.legal_balls_bowled) > 0 
        THEN round((GREATEST(0, c.target - c.runs_scored_so_far) * 6.0) / (120 - c.legal_balls_bowled), 2)
        ELSE NULL 
    END AS required_run_rate,

    -- Condition: Region Mapping
    CASE 
        WHEN c.venue LIKE '%Wankhede%' OR c.venue LIKE '%Eden Gardens%' OR c.venue LIKE '%Chinnaswamy%'
             OR c.venue LIKE '%Kotla%' OR c.venue LIKE '%Arun Jaitley%' OR c.venue LIKE '%Chepauk%'
             OR c.venue LIKE '%Chidambaram%' OR c.venue LIKE '%Rajiv Gandhi%' OR c.venue LIKE '%Ahmedabad%'
             OR c.venue LIKE '%Narendra Modi%' OR c.venue LIKE '%Punjab Cricket%' OR c.venue LIKE '%Mohali%'
             OR c.venue LIKE '%PCA%' OR c.venue LIKE '%Sawai Mansingh%' OR c.venue LIKE '%Jaipur%'
             OR c.venue LIKE '%BRSABV%' OR c.venue LIKE '%Lucknow%' OR c.venue LIKE '%Ekana%'
             OR c.venue LIKE '%Dubai%' OR c.venue LIKE '%Sharjah%' OR c.venue LIKE '%Abu Dhabi%'
             OR c.venue LIKE '%Zayed%' OR c.venue LIKE '%Oman%' OR c.venue LIKE '%Al Amerat%'
             OR c.venue LIKE '%Lahore%' OR c.venue LIKE '%Karachi%' OR c.venue LIKE '%Rawalpindi%'
             OR c.venue LIKE '%Colombo%' OR c.venue LIKE '%Kandy%' OR c.venue LIKE '%Premadasa%'
             OR c.venue LIKE '%Dhaka%' OR c.venue LIKE '%Mirpur%' OR c.venue LIKE '%Chattogram%'
             OR c.city IN ('Mumbai', 'Kolkata', 'Bengaluru', 'Delhi', 'Chennai', 'Hyderabad', 'Ahmedabad', 'Jaipur', 'Lucknow', 'Mohali', 'Dubai', 'Sharjah', 'Abu Dhabi', 'Lahore', 'Karachi', 'Colombo', 'Dhaka')
        THEN 'Subcontinent'

        WHEN c.venue LIKE '%Melbourne%' OR c.venue LIKE '%MCG%' OR c.venue LIKE '%Sydney%' OR c.venue LIKE '%SCG%'
             OR c.venue LIKE '%Adelaide%' OR c.venue LIKE '%Brisbane%' OR c.venue LIKE '%Gabba%'
             OR c.venue LIKE '%Perth%' OR c.venue LIKE '%Optus%' OR c.venue LIKE '%Hobart%'
             OR c.venue LIKE '%Auckland%' OR c.venue LIKE '%Wellington%' OR c.venue LIKE '%Christchurch%'
             OR c.city IN ('Melbourne', 'Sydney', 'Brisbane', 'Perth', 'Adelaide', 'Hobart', 'Auckland', 'Wellington', 'Christchurch')
        THEN 'Australasia'

        WHEN c.venue LIKE '%Wanderers%' OR c.venue LIKE '%Johannesburg%' OR c.venue LIKE '%Newlands%'
             OR c.venue LIKE '%Cape Town%' OR c.venue LIKE '%Kingsmead%' OR c.venue LIKE '%Durban%'
             OR c.venue LIKE '%SuperSport%' OR c.venue LIKE '%Centurion%' OR c.venue LIKE '%St George%'
             OR c.venue LIKE '%Gqeberha%' OR c.venue LIKE '%Harare%' OR c.venue LIKE '%Bulawayo%'
             OR c.venue LIKE '%Rwanda%' OR c.venue LIKE '%Gahanga%' OR c.venue LIKE '%Uganda%'
             OR c.venue LIKE '%Windhoek%' OR c.venue LIKE '%Nairobi%'
             OR c.city IN ('Johannesburg', 'Cape Town', 'Durban', 'Centurion', 'Harare', 'Kigali', 'Nairobi')
        THEN 'Africa'

        WHEN c.venue LIKE '%Kensington%' OR c.venue LIKE '%Barbados%' OR c.venue LIKE '%Bridgetown%'
             OR c.venue LIKE '%Queen''s Park%' OR c.venue LIKE '%Trinidad%' OR c.venue LIKE '%Port of Spain%'
             OR c.venue LIKE '%Brian Lara%' OR c.venue LIKE '%Tarouba%' OR c.venue LIKE '%Providence%'
             OR c.venue LIKE '%Guyana%' OR c.venue LIKE '%Sabina%' OR c.venue LIKE '%Jamaica%'
             OR c.venue LIKE '%Daren Sammy%' OR c.venue LIKE '%St Lucia%' OR c.venue LIKE '%Warner Park%'
             OR c.venue LIKE '%St Kitts%' OR c.venue LIKE '%Sir Vivian Richards%' OR c.venue LIKE '%Antigua%'
        THEN 'Caribbean'

        WHEN c.venue LIKE '%Lord''s%' OR c.venue LIKE '%Oval%' OR c.venue LIKE '%Edgbaston%'
             OR c.venue LIKE '%Old Trafford%' OR c.venue LIKE '%Trent Bridge%' OR c.venue LIKE '%Headingley%'
             OR c.venue LIKE '%Rose Bowl%' OR c.venue LIKE '%Southampton%' OR c.venue LIKE '%Sophia Gardens%'
             OR c.venue LIKE '%Cardiff%' OR c.venue LIKE '%Bristol%' OR c.venue LIKE '%Taunton%'
             OR c.city IN ('London', 'Birmingham', 'Manchester', 'Nottingham', 'Leeds', 'Southampton', 'Cardiff')
        THEN 'England'

        ELSE 'Other'
    END AS region,

    -- Venue Context from venue_lookup
    COALESCE(vl.avg_first_innings_score, 158.0) AS venue_avg_first_innings_score,
    COALESCE(vl.chasing_win_pct, 50.0) AS venue_chasing_win_pct,
    COALESCE(
        NULLIF(vl.boundary_size_manual, ''),
        vl.boundary_size_suggested,
        'medium'
    ) AS boundary_size,

    -- Dew Proxy: 2nd innings in Subcontinent night games
    CASE 
        WHEN c.innings = 2 AND (c.day_night = 'Day/Night' OR c.venue LIKE '%(D/N)%') 
             AND (c.venue LIKE '%Wankhede%' OR c.venue LIKE '%Eden Gardens%' OR c.venue LIKE '%Chinnaswamy%' OR c.venue LIKE '%Kotla%' OR c.venue LIKE '%Dubai%' OR c.venue LIKE '%Sharjah%')
        THEN 1 
        ELSE 0 
    END AS is_dew_likely,

    -- Opposition Strength
    COALESCE(top4_bowl.is_top4, 0) AS is_bowling_team_top4,
    COALESCE(top4_bat.is_top4, 0) AS is_batting_team_top4

FROM cumulative_state c
LEFT JOIN venue_lookup vl ON c.venue = vl.venue
LEFT JOIN team_season_ranks top4_bowl ON c.league = top4_bowl.league AND c.season = top4_bowl.season AND c.bowling_team = top4_bowl.team
LEFT JOIN team_season_ranks top4_bat ON c.league = top4_bat.league AND c.season = top4_bat.season AND c.batting_team = top4_bat.team
;
""")

enhanced_count = con.execute("SELECT count(*) FROM deliveries_enhanced").fetchone()[0]
print(f"\nSuccessfully built deliveries_enhanced table: {enhanced_count:,} rows")

# 5. Summary Checks
print("\n=== PHASE 2 FEATURE AUDIT ===")
phase_dist = con.execute("SELECT phase, count(*) FROM deliveries_enhanced GROUP BY phase").fetchall()
print("Phase distribution:")
for p, cnt in phase_dist:
    print(f"  {p}: {cnt:,} balls ({round(cnt*100/enhanced_count, 1)}%)")

region_dist = con.execute("SELECT region, count(*) FROM deliveries_enhanced GROUP BY region ORDER BY count(*) DESC").fetchall()
print("\nRegion distribution:")
for r, cnt in region_dist:
    print(f"  {r}: {cnt:,} balls ({round(cnt*100/enhanced_count, 1)}%)")

boundary_dist = con.execute("SELECT boundary_size, count(*) FROM deliveries_enhanced GROUP BY boundary_size").fetchall()
print("\nBoundary size distribution:")
for b, cnt in boundary_dist:
    print(f"  {b}: {cnt:,} balls")

sample_2nd = con.execute("""
SELECT 
    match_id, over, ball, batter, bowler, runs_scored_so_far, target, runs_required, balls_remaining, wickets_in_hand, required_run_rate
FROM deliveries_enhanced
WHERE innings = 2 AND league = 'IPL'
ORDER BY match_id, over, ball
LIMIT 5
""").df()
print("\nSample Innings 2 Match State (IPL):")
print(sample_2nd)

# Export sample derived feature table to outputs
sample_2nd.to_csv("d:/crick/outputs/phase2_sample_derived_features.csv", index=False)
print("\nSaved d:/crick/outputs/phase2_sample_derived_features.csv")

con.close()
print("Phase 2 feature engineering complete!")
