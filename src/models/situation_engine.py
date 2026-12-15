import math
import yaml
import duckdb
import pandas as pd
import numpy as np
import os

# --- 1. CORE STATISTICAL FORMULAS ---

def compute_wilson_ci(successes: int, attempts: int, confidence: float = 0.95):
    """
    Computes the Wilson Score 95% Confidence Interval for a binomial proportion.
    Handles boundary cases (0 attempts, 0 successes, all successes) safely.
    """
    if attempts <= 0:
        return (0.0, 0.0)
    
    # z for two-sided confidence interval
    z = 1.95996 if abs(confidence - 0.95) < 1e-4 else 1.64485
    p_hat = float(successes) / float(attempts)
    n = float(attempts)
    
    denominator = 1.0 + (z**2) / n
    centre_adjusted_probability = p_hat + (z**2) / (2.0 * n)
    adjusted_std_dev = math.sqrt((p_hat * (1.0 - p_hat) / n) + (z**2) / (4.0 * (n**2)))
    
    lower_bound = (centre_adjusted_probability - z * adjusted_std_dev) / denominator
    upper_bound = (centre_adjusted_probability + z * adjusted_std_dev) / denominator
    
    lower_bound = max(0.0, min(1.0, lower_bound))
    upper_bound = max(0.0, min(1.0, upper_bound))
    
    return (round(lower_bound * 100.0, 2), round(upper_bound * 100.0, 2))

def compute_shrunk_pct(successes: int, attempts: int, baseline_rate: float, k: float = 10.0):
    """
    Computes Bayesian shrinkage estimate toward baseline rate with pseudo-prior weight k.
    shrunk = (successes + k * baseline) / (attempts + k)
    """
    if attempts <= 0 and k <= 0:
        return 0.0
    shrunk = (float(successes) + k * float(baseline_rate)) / (float(attempts) + k)
    return round(shrunk * 100.0, 2)


# --- 2. SITUATION EXTRACTION ENGINE ---

class SituationEngine:
    def __init__(self, db_path: str = "d:/crick/data/processed/cricket.duckdb", config_path: str = "d:/crick/src/models/situations_config.yaml"):
        self.db_path = db_path
        self.config_path = config_path
        with open(config_path, "r") as f:
            self.config = yaml.safe_load(f)
        self.k_factor = self.config.get("bayesian_shrinkage", {}).get("k_factor", 10.0)
        self.min_attempts_split = self.config.get("bayesian_shrinkage", {}).get("min_attempts_split", 10)
        self.min_attempts_overall = self.config.get("bayesian_shrinkage", {}).get("min_attempts_overall_rank", 15)

    def run_all_situations(self):
        con = duckdb.connect(self.db_path)
        print("Connected to DuckDB. Executing Situation Library Engine...")

        # Precompute match win lookup for secondary team win %
        con.execute("""
        CREATE OR REPLACE TABLE match_winners_lookup AS
        SELECT match_id, winner FROM raw_match_info WHERE winner IS NOT NULL AND winner != '';
        """)

        all_results = []

        # -------------------------------------------------------------
        # SITUATION 1 (Bowling): Defend 11 in last over (<= 10 runs conceded)
        # -------------------------------------------------------------
        print("Processing Situation 1: Defend 11 in last over...")
        s1_query = """
        WITH over_20_attempts AS (
            SELECT 
                d.match_id,
                d.bowler AS player,
                d.league,
                d.season,
                d.region,
                d.day_night,
                d.bowling_team AS team,
                sum(d.total_runs) AS runs_conceded,
                m.winner
            FROM deliveries_enhanced d
            LEFT JOIN match_winners_lookup m ON d.match_id = m.match_id
            WHERE d.innings = 2 AND d.over = 19
            GROUP BY d.match_id, d.bowler, d.league, d.season, d.region, d.day_night, d.bowling_team, m.winner
            -- Filter where at start of over 20, batting team had <= 11 runs required
            HAVING (SELECT min(runs_required) FROM deliveries_enhanced e WHERE e.match_id = d.match_id AND e.innings = 2 AND e.over = 19) <= 11
        )
        SELECT 
            'bowl_defend_11_last_over' AS situation_id,
            'Defend 11 in last over' AS situation_name,
            'bowling' AS situation_type,
            player,
            league,
            season,
            region,
            day_night,
            team,
            runs_conceded <= 10 AS is_success,
            winner = team AS team_won
        FROM over_20_attempts;
        """
        con.execute(f"CREATE OR REPLACE TABLE sit_raw_1 AS {s1_query}")

        # -------------------------------------------------------------
        # SITUATION 2 (Bowling): Defend 6 off last 3 balls (<= 5 conceded)
        # -------------------------------------------------------------
        print("Processing Situation 2: Defend 6 off last 3 balls...")
        s2_query = """
        WITH last_3_attempts AS (
            SELECT 
                d.match_id,
                d.bowler AS player,
                d.league,
                d.season,
                d.region,
                d.day_night,
                d.bowling_team AS team,
                sum(d.total_runs) AS runs_conceded,
                m.winner
            FROM deliveries_enhanced d
            LEFT JOIN match_winners_lookup m ON d.match_id = m.match_id
            WHERE d.innings = 2 AND d.over = 19 AND d.balls_remaining <= 3
            GROUP BY d.match_id, d.bowler, d.league, d.season, d.region, d.day_night, d.bowling_team, m.winner
            HAVING (SELECT min(runs_required) FROM deliveries_enhanced e WHERE e.match_id = d.match_id AND e.innings = 2 AND e.over = 19 AND e.balls_remaining <= 3) <= 6
        )
        SELECT 
            'bowl_defend_6_last_3' AS situation_id,
            'Defend 6 off last 3 balls' AS situation_name,
            'bowling' AS situation_type,
            player,
            league,
            season,
            region,
            day_night,
            team,
            runs_conceded <= 5 AS is_success,
            winner = team AS team_won
        FROM last_3_attempts;
        """
        con.execute(f"CREATE OR REPLACE TABLE sit_raw_2 AS {s2_query}")

        # -------------------------------------------------------------
        # SITUATION 3 (Bowling): Defend 20 off last 2 overs (team wins)
        # -------------------------------------------------------------
        print("Processing Situation 3: Defend 20 off last 2 overs...")
        s3_query = """
        WITH death_2_attempts AS (
            SELECT 
                d.match_id,
                d.bowler AS player,
                d.league,
                d.season,
                d.region,
                d.day_night,
                d.bowling_team AS team,
                m.winner
            FROM deliveries_enhanced d
            LEFT JOIN match_winners_lookup m ON d.match_id = m.match_id
            WHERE d.innings = 2 AND d.over >= 18
            GROUP BY d.match_id, d.bowler, d.league, d.season, d.region, d.day_night, d.bowling_team, m.winner
            HAVING (SELECT min(runs_required) FROM deliveries_enhanced e WHERE e.match_id = d.match_id AND e.innings = 2 AND e.over = 18) <= 20
        )
        SELECT 
            'bowl_defend_20_last_2_overs' AS situation_id,
            'Defend 20 off last 2 overs' AS situation_name,
            'bowling' AS situation_type,
            player,
            league,
            season,
            region,
            day_night,
            team,
            winner = team AS is_success,
            winner = team AS team_won
        FROM death_2_attempts;
        """
        con.execute(f"CREATE OR REPLACE TABLE sit_raw_3 AS {s3_query}")

        # -------------------------------------------------------------
        # SITUATION 4 (Bowling): First over of Powerplay (wicket or <= 6)
        # -------------------------------------------------------------
        print("Processing Situation 4: First over of Powerplay...")
        s4_query = """
        WITH over_1_attempts AS (
            SELECT 
                d.match_id,
                d.innings,
                d.bowler AS player,
                d.league,
                d.season,
                d.region,
                d.day_night,
                d.bowling_team AS team,
                sum(d.total_runs) AS runs_conceded,
                sum(CASE WHEN d.wicket_kind IS NOT NULL AND d.wicket_kind != '' AND d.wicket_kind != 'retired hurt' THEN 1 ELSE 0 END) AS wickets_taken,
                m.winner
            FROM deliveries_enhanced d
            LEFT JOIN match_winners_lookup m ON d.match_id = m.match_id
            WHERE d.over = 0
            GROUP BY d.match_id, d.innings, d.bowler, d.league, d.season, d.region, d.day_night, d.bowling_team, m.winner
        )
        SELECT 
            'bowl_first_over_powerplay' AS situation_id,
            'First over of Powerplay' AS situation_name,
            'bowling' AS situation_type,
            player,
            league,
            season,
            region,
            day_night,
            team,
            (wickets_taken >= 1 OR runs_conceded <= 6) AS is_success,
            winner = team AS team_won
        FROM over_1_attempts;
        """
        con.execute(f"CREATE OR REPLACE TABLE sit_raw_4 AS {s4_query}")

        # -------------------------------------------------------------
        # SITUATION 5 (Bowling): Death overs vs set batter (Economy < 9.5)
        # -------------------------------------------------------------
        print("Processing Situation 5: Death overs vs set batter...")
        s5_query = """
        WITH batter_scores AS (
            SELECT match_id, innings, batter, sum(runs_batter) AS batter_total
            FROM deliveries_enhanced
            GROUP BY match_id, innings, batter
        ),
        death_vs_set AS (
            SELECT 
                d.match_id,
                d.over,
                d.bowler AS player,
                d.league,
                d.season,
                d.region,
                d.day_night,
                d.bowling_team AS team,
                sum(d.total_runs) AS runs_conceded,
                m.winner
            FROM deliveries_enhanced d
            JOIN batter_scores bs ON d.match_id = bs.match_id AND d.innings = bs.innings AND d.batter = bs.batter
            LEFT JOIN match_winners_lookup m ON d.match_id = m.match_id
            WHERE d.phase = 'Death' AND bs.batter_total >= 25
            GROUP BY d.match_id, d.over, d.bowler, d.league, d.season, d.region, d.day_night, d.bowling_team, m.winner
        )
        SELECT 
            'bowl_death_vs_set_batter' AS situation_id,
            'Death overs vs set batter' AS situation_name,
            'bowling' AS situation_type,
            player,
            league,
            season,
            region,
            day_night,
            team,
            runs_conceded < 10 AS is_success,
            winner = team AS team_won
        FROM death_vs_set;
        """
        con.execute(f"CREATE OR REPLACE TABLE sit_raw_5 AS {s5_query}")

        # -------------------------------------------------------------
        # SITUATION 6 (Bowling): Middle overs when RRR < 8 (wicket or <= 6)
        # -------------------------------------------------------------
        print("Processing Situation 6: Middle overs when RRR < 8...")
        s6_query = """
        WITH middle_rrr_attempts AS (
            SELECT 
                d.match_id,
                d.over,
                d.bowler AS player,
                d.league,
                d.season,
                d.region,
                d.day_night,
                d.bowling_team AS team,
                sum(d.total_runs) AS runs_conceded,
                sum(CASE WHEN d.wicket_kind IS NOT NULL AND d.wicket_kind != '' THEN 1 ELSE 0 END) AS wickets_taken,
                m.winner
            FROM deliveries_enhanced d
            LEFT JOIN match_winners_lookup m ON d.match_id = m.match_id
            WHERE d.innings = 2 AND d.phase = 'Middle' AND d.required_run_rate < 8.0
            GROUP BY d.match_id, d.over, d.bowler, d.league, d.season, d.region, d.day_night, d.bowling_team, m.winner
        )
        SELECT 
            'bowl_middle_rrr_under_8' AS situation_id,
            'Middle overs when RRR under 8' AS situation_name,
            'bowling' AS situation_type,
            player,
            league,
            season,
            region,
            day_night,
            team,
            (wickets_taken >= 1 OR runs_conceded <= 6) AS is_success,
            winner = team AS team_won
        FROM middle_rrr_attempts;
        """
        con.execute(f"CREATE OR REPLACE TABLE sit_raw_6 AS {s6_query}")

        # -------------------------------------------------------------
        # SITUATION 7 (Batting): Chase 14 in last over
        # -------------------------------------------------------------
        print("Processing Situation 7: Chase 14 in last over...")
        s7_query = """
        WITH chase_14_attempts AS (
            SELECT 
                d.match_id,
                d.batter AS player,
                d.league,
                d.season,
                d.region,
                d.day_night,
                d.batting_team AS team,
                m.winner
            FROM deliveries_enhanced d
            LEFT JOIN match_winners_lookup m ON d.match_id = m.match_id
            WHERE d.innings = 2 AND d.over = 19
            GROUP BY d.match_id, d.batter, d.league, d.season, d.region, d.day_night, d.batting_team, m.winner
            HAVING (SELECT max(runs_required) FROM deliveries_enhanced e WHERE e.match_id = d.match_id AND e.innings = 2 AND e.over = 19) >= 14
        )
        SELECT 
            'bat_chase_14_last_over' AS situation_id,
            'Chase 14 in last over' AS situation_name,
            'batting' AS situation_type,
            player,
            league,
            season,
            region,
            day_night,
            team,
            winner = team AS is_success,
            winner = team AS team_won
        FROM chase_14_attempts;
        """
        con.execute(f"CREATE OR REPLACE TABLE sit_raw_7 AS {s7_query}")

        # -------------------------------------------------------------
        # SITUATION 8 (Batting): Need 30+ off last 3 overs
        # -------------------------------------------------------------
        print("Processing Situation 8: Need 30+ off last 3 overs...")
        s8_query = """
        WITH chase_30_attempts AS (
            SELECT 
                d.match_id,
                d.batter AS player,
                d.league,
                d.season,
                d.region,
                d.day_night,
                d.batting_team AS team,
                m.winner
            FROM deliveries_enhanced d
            LEFT JOIN match_winners_lookup m ON d.match_id = m.match_id
            WHERE d.innings = 2 AND d.over >= 17
            GROUP BY d.match_id, d.batter, d.league, d.season, d.region, d.day_night, d.batting_team, m.winner
            HAVING (SELECT max(runs_required) FROM deliveries_enhanced e WHERE e.match_id = d.match_id AND e.innings = 2 AND e.over = 17) >= 30
        )
        SELECT 
            'bat_need_30_last_3_overs' AS situation_id,
            'Need 30+ off last 3 overs' AS situation_name,
            'batting' AS situation_type,
            player,
            league,
            season,
            region,
            day_night,
            team,
            winner = team AS is_success,
            winner = team AS team_won
        FROM chase_30_attempts;
        """
        con.execute(f"CREATE OR REPLACE TABLE sit_raw_8 AS {s8_query}")

        # -------------------------------------------------------------
        # SITUATION 9 (Batting): Walk in at 3 down inside 8 overs (25+ @ SR > 130)
        # -------------------------------------------------------------
        print("Processing Situation 9: Walk in at 3 down inside 8 overs...")
        s9_query = """
        WITH innings_stats AS (
            SELECT 
                d.match_id,
                d.innings,
                d.batter AS player,
                d.league,
                d.season,
                d.region,
                d.day_night,
                d.batting_team AS team,
                sum(d.runs_batter) AS runs_scored,
                count(*) AS balls_faced,
                round((sum(d.runs_batter) * 100.0) / count(*), 1) AS sr,
                m.winner
            FROM deliveries_enhanced d
            LEFT JOIN match_winners_lookup m ON d.match_id = m.match_id
            WHERE (10 - d.wickets_in_hand) >= 3 AND d.over < 8
            GROUP BY d.match_id, d.innings, d.batter, d.league, d.season, d.region, d.day_night, d.batting_team, m.winner
        )
        SELECT 
            'bat_walk_in_3_down_inside_8' AS situation_id,
            'Walk in at 3 down inside 8 overs' AS situation_name,
            'batting' AS situation_type,
            player,
            league,
            season,
            region,
            day_night,
            team,
            (runs_scored >= 25 AND sr > 130.0) AS is_success,
            winner = team AS team_won
        FROM innings_stats;
        """
        con.execute(f"CREATE OR REPLACE TABLE sit_raw_9 AS {s9_query}")

        # -------------------------------------------------------------
        # SITUATION 10 (Batting): Finisher in last 2 overs (15+ off <= 8 balls)
        # -------------------------------------------------------------
        print("Processing Situation 10: Finisher in last 2 overs...")
        s10_query = """
        WITH finisher_attempts AS (
            SELECT 
                d.match_id,
                d.innings,
                d.batter AS player,
                d.league,
                d.season,
                d.region,
                d.day_night,
                d.batting_team AS team,
                sum(d.runs_batter) AS runs_scored,
                count(*) AS balls_faced,
                m.winner
            FROM deliveries_enhanced d
            LEFT JOIN match_winners_lookup m ON d.match_id = m.match_id
            WHERE d.over >= 18
            GROUP BY d.match_id, d.innings, d.batter, d.league, d.season, d.region, d.day_night, d.batting_team, m.winner
        )
        SELECT 
            'bat_finisher_last_2_overs' AS situation_id,
            'Finisher in last 2 overs' AS situation_name,
            'batting' AS situation_type,
            player,
            league,
            season,
            region,
            day_night,
            team,
            (runs_scored >= 15 AND balls_faced <= 8) OR (runs_scored >= 20 AND (runs_scored * 100.0 / balls_faced) >= 180.0) AS is_success,
            winner = team AS team_won
        FROM finisher_attempts;
        """
        con.execute(f"CREATE OR REPLACE TABLE sit_raw_10 AS {s10_query}")

        # -------------------------------------------------------------
        # SITUATION 11 (Batting): Bat with <= 2 wickets in hand
        # -------------------------------------------------------------
        print("Processing Situation 11: Bat with <= 2 wickets in hand...")
        s11_query = """
        WITH tail_attempts AS (
            SELECT 
                d.match_id,
                d.innings,
                d.batter AS player,
                d.league,
                d.season,
                d.region,
                d.day_night,
                d.batting_team AS team,
                sum(d.runs_batter) AS runs_scored,
                count(*) AS balls_faced,
                m.winner
            FROM deliveries_enhanced d
            LEFT JOIN match_winners_lookup m ON d.match_id = m.match_id
            WHERE d.wickets_in_hand <= 2
            GROUP BY d.match_id, d.innings, d.batter, d.league, d.season, d.region, d.day_night, d.batting_team, m.winner
            HAVING count(*) >= 4
        )
        SELECT 
            'bat_tail_wickets_le_2' AS situation_id,
            'Bat with <= 2 wickets in hand' AS situation_name,
            'batting' AS situation_type,
            player,
            league,
            season,
            region,
            day_night,
            team,
            (runs_scored >= 15 OR (runs_scored * 100.0 / balls_faced) >= 130.0) AS is_success,
            winner = team AS team_won
        FROM tail_attempts;
        """
        con.execute(f"CREATE OR REPLACE TABLE sit_raw_11 AS {s11_query}")

        # -------------------------------------------------------------
        # SITUATION 12 (Batting): Death SR vs Top 4 Opposition
        # -------------------------------------------------------------
        print("Processing Situation 12: Death SR vs Top 4 Opposition...")
        s12_query = """
        WITH death_top4_attempts AS (
            SELECT 
                d.match_id,
                d.innings,
                d.batter AS player,
                d.league,
                d.season,
                d.region,
                d.day_night,
                d.batting_team AS team,
                sum(d.runs_batter) AS runs_scored,
                count(*) AS balls_faced,
                m.winner
            FROM deliveries_enhanced d
            LEFT JOIN match_winners_lookup m ON d.match_id = m.match_id
            WHERE d.phase = 'Death' AND d.is_bowling_team_top4 = 1
            GROUP BY d.match_id, d.innings, d.batter, d.league, d.season, d.region, d.day_night, d.batting_team, m.winner
            HAVING count(*) >= 8
        )
        SELECT 
            'bat_death_sr_vs_top4' AS situation_id,
            'Death SR vs Top 4 Opposition' AS situation_name,
            'batting' AS situation_type,
            player,
            league,
            season,
            region,
            day_night,
            team,
            (runs_scored * 100.0 / balls_faced) >= 165.0 AS is_success,
            winner = team AS team_won
        FROM death_top4_attempts;
        """
        con.execute(f"CREATE OR REPLACE TABLE sit_raw_12 AS {s12_query}")

        # Union all 12 situations into unified table
        print("\nUnioning all situation events into situation_events_master...")
        con.execute("""
        CREATE OR REPLACE TABLE situation_events_master AS
        SELECT * FROM sit_raw_1
        UNION ALL SELECT * FROM sit_raw_2
        UNION ALL SELECT * FROM sit_raw_3
        UNION ALL SELECT * FROM sit_raw_4
        UNION ALL SELECT * FROM sit_raw_5
        UNION ALL SELECT * FROM sit_raw_6
        UNION ALL SELECT * FROM sit_raw_7
        UNION ALL SELECT * FROM sit_raw_8
        UNION ALL SELECT * FROM sit_raw_9
        UNION ALL SELECT * FROM sit_raw_10
        UNION ALL SELECT * FROM sit_raw_11
        UNION ALL SELECT * FROM sit_raw_12;
        """)

        total_events = con.execute("SELECT count(*) FROM situation_events_master").fetchone()[0]
        print(f"Total situation events extracted: {total_events:,}")

        # -------------------------------------------------------------
        # COMPUTE LEAGUE AND REGIONAL BASELINES PER SITUATION
        # -------------------------------------------------------------
        print("\nComputing global and regional baselines per situation...")
        con.execute("""
        CREATE OR REPLACE TABLE situation_baselines AS
        SELECT 
            situation_id,
            count(*) AS total_attempts,
            sum(CASE WHEN is_success THEN 1 ELSE 0 END) AS total_successes,
            round(avg(CASE WHEN is_success THEN 1.0 ELSE 0.0 END) * 100.0, 2) AS global_baseline_pct,
            round(avg(CASE WHEN region = 'Subcontinent' AND is_success THEN 1.0 WHEN region = 'Subcontinent' THEN 0.0 ELSE NULL END) * 100.0, 2) AS sub_baseline_pct,
            round(avg(CASE WHEN region != 'Subcontinent' AND is_success THEN 1.0 WHEN region != 'Subcontinent' THEN 0.0 ELSE NULL END) * 100.0, 2) AS outside_baseline_pct
        FROM situation_events_master
        GROUP BY situation_id;
        """)
        baselines_df = con.execute("SELECT * FROM situation_baselines").df()
        print(baselines_df)

        # -------------------------------------------------------------
        # COMPUTE PLAYER-LEVEL METRICS WITH BAYESIAN SHRINKAGE & WILSON CI
        # -------------------------------------------------------------
        print("\nComputing player-level metrics across all situations and splits in DuckDB...")
        baselines = dict(zip(baselines_df['situation_id'], baselines_df['global_baseline_pct'] / 100.0))

        # Overall summary per player and situation via DuckDB SQL
        player_stats_query = """
        SELECT 
            situation_id,
            situation_name,
            situation_type,
            player,
            count(*) AS attempts,
            sum(CASE WHEN is_success THEN 1 ELSE 0 END) AS successes,
            sum(CASE WHEN team_won THEN 1 ELSE 0 END) AS team_wins,
            round(sum(CASE WHEN is_success THEN 1.0 ELSE 0.0 END) * 100.0 / count(*), 2) AS raw_pct,
            round(sum(CASE WHEN team_won THEN 1.0 ELSE 0.0 END) * 100.0 / count(*), 2) AS team_win_pct
        FROM situation_events_master
        GROUP BY situation_id, situation_name, situation_type, player;
        """
        player_stats = con.execute(player_stats_query).df()
        player_stats['attempts'] = player_stats['attempts'].fillna(0).astype(int)
        player_stats['successes'] = player_stats['successes'].fillna(0).astype(int)
        player_stats['team_wins'] = player_stats['team_wins'].fillna(0).astype(int)

        # Apply Bayesian Shrinkage & Wilson CI
        shrunk_list = []
        ci_lower_list = []
        ci_upper_list = []
        is_ranked_list = []

        for _, row in player_stats.iterrows():
            sit_id = row['situation_id']
            att = int(row['attempts'])
            succ = int(row['successes'])
            base = baselines.get(sit_id, 0.35)

            shrunk = compute_shrunk_pct(succ, att, base, k=self.k_factor)
            ci_low, ci_high = compute_wilson_ci(succ, att, confidence=0.95)

            shrunk_list.append(shrunk)
            ci_lower_list.append(ci_low)
            ci_upper_list.append(ci_high)
            is_ranked_list.append(att >= self.min_attempts_overall)

        player_stats['shrunk_pct'] = shrunk_list
        player_stats['wilson_ci_lower'] = ci_lower_list
        player_stats['wilson_ci_upper'] = ci_upper_list
        player_stats['is_ranked'] = is_ranked_list

        # Regional Travel Gap calculation (Subcontinent vs Outside)
        travel_query = """
        WITH reg_summary AS (
            SELECT 
                situation_id,
                player,
                sum(CASE WHEN region = 'Subcontinent' THEN 1 ELSE 0 END) AS sub_attempts,
                sum(CASE WHEN region = 'Subcontinent' AND is_success THEN 1 ELSE 0 END) AS sub_successes,
                sum(CASE WHEN region != 'Subcontinent' THEN 1 ELSE 0 END) AS out_attempts,
                sum(CASE WHEN region != 'Subcontinent' AND is_success THEN 1 ELSE 0 END) AS out_successes
            FROM situation_events_master
            GROUP BY situation_id, player
        )
        SELECT 
            situation_id,
            player,
            sub_attempts,
            out_attempts,
            CASE 
                WHEN sub_attempts >= 10 AND out_attempts >= 10 
                THEN round((sub_successes * 100.0 / sub_attempts) - (out_successes * 100.0 / out_attempts), 2)
                ELSE NULL 
            END AS travel_gap
        FROM reg_summary;
        """
        travel_df = con.execute(travel_query).df()

        # Merge travel gap into main player stats
        player_stats = pd.merge(player_stats, travel_df, on=['situation_id', 'player'], how='left')

        # Save to DuckDB and CSV
        con.execute("CREATE OR REPLACE TABLE situation_player_metrics AS SELECT * FROM player_stats")
        output_csv = "d:/crick/outputs/situation_player_metrics.csv"
        player_stats.to_csv(output_csv, index=False)
        print(f"Exported player metrics to {output_csv}")

        con.close()
        return player_stats


if __name__ == "__main__":
    engine = SituationEngine()
    df = engine.run_all_situations()
    print("\nTop 5 Ranked Performers in Defend 11 (Over 20):")
    s1 = df[(df['situation_id'] == 'bowl_defend_11_last_over') & (df['is_ranked'])].sort_values(by='shrunk_pct', ascending=False)
    print(s1[['player', 'attempts', 'raw_pct', 'shrunk_pct', 'wilson_ci_lower', 'wilson_ci_upper', 'team_win_pct']].head(10))
