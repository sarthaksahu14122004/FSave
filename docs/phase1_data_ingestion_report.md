# Phase 1: Data Ingestion & Quality Audit Report
## Franchise Scouting and Auction Valuation Engine (FSAVE)

**Project Stage**: Phase 1 Complete — Awaiting Approval  
**Date**: November 2026  
**Primary Database**: `d:/crick/data/processed/cricket.duckdb` (DuckDB v2.0.0)  

---

## 1. Executive Summary

Phase 1 establishes the single source of truth for all ball-by-ball deliveries, match context metadata, player cross-registry identifiers, and IPL auction financials. 

- **Total Ingested Deliveries**: **1,115,689 balls** parsed and normalized into DuckDB.
- **Total Matches**: **4,889 matches** (1,243 IPL + 3,646 T20 Internationals).
- **Player Cross-Matching Accuracy**: **99.94%** (5,223 of 5,226 active players resolved to official Cricsheet UUIDs).
- **Auction Data**: Both IPL 2022 Mega Auction and IPL 2024 Auction results ingested with player names, nationalities, roles, and transaction prices.
- **Top 40 Venue Template**: Generated with match counts, average first innings score, and chasing win percentage.

---

## 2. Ingested Datasets Breakdown

| Dataset Name | Source | Raw Records | Processed Table in DuckDB | Schema Highlights |
| :--- | :--- | :--- | :--- | :--- |
| **IPL Ball-by-Ball** | Cricsheet | 295,732 deliveries | `raw_deliveries_ipl` | All 17 seasons (2008–2024), 1,243 matches |
| **T20I Ball-by-Ball** | Cricsheet | 819,957 deliveries | `raw_deliveries_t20i` | Men's T20 Internationals, 3,646 matches |
| **Unified Deliveries** | Ingestion ETL | **1,115,689 balls** | `unified_ball_by_ball` | Standardized delivery format |
| **Match Info** | Cricsheet | 11,235 matches | `raw_match_info` | Venue, city, toss winner, toss decision, margin |
| **People Register** | Cricsheet | 18,683 players | `raw_people` | Cross-league mapping: Cricinfo, BCCI, BigBash, Opta |
| **IPL 2024 Auction** | BCCI / Kaggle | 342 players | `d:/crick/data/raw/ipl_2024_auction.csv` | Price, role, nationality, team |
| **IPL 2022 Auction** | BCCI / Kaggle | 589 players | `d:/crick/data/raw/ipl_2022_auction.csv` | Mega auction base price, sold price, role |

---

## 3. Unified Delivery Schema

The table `unified_ball_by_ball` in DuckDB standardizes every ball to the exact project specification:

```sql
CREATE TABLE unified_ball_by_ball (
    match_id         VARCHAR,      -- Unique match ID
    league           VARCHAR,      -- 'IPL' or 'T20I'
    season           VARCHAR,      -- Tournament season
    date             DATE,         -- Match date
    venue            VARCHAR,      -- Stadium name
    city             VARCHAR,      -- Host city
    innings          INTEGER,      -- 1 or 2 (or super over 3/4)
    over             INTEGER,      -- Completed over index (0 to 19)
    ball             INTEGER,      -- Legal delivery in over (1 to 6+)
    batter           VARCHAR,      -- Striker name
    bowler           VARCHAR,      -- Bowler name
    non_striker      VARCHAR,      -- Non-striker name
    runs_batter      INTEGER,      -- Runs off the bat
    extras           INTEGER,      -- Extras conceded
    total_runs       INTEGER,      -- Total runs on delivery
    wicket_kind      VARCHAR,      -- Dismissal type (caught, bowled, lbw, etc.)
    player_out       VARCHAR,      -- Dismissed batter
    batting_team     VARCHAR,      -- Batting side
    bowling_team     VARCHAR,      -- Bowling side
    toss_winner      VARCHAR,      -- Toss winner
    toss_decision    VARCHAR,      -- 'bat' or 'field'
    day_night        VARCHAR       -- 'Day/Night' or 'Regular'
);
```

---

## 4. Player Identity Mapping & Cricsheet Register Audit

Cross-league player mapping ensures that performances across IPL, T20Is, and global leagues link to a singular canonical ID rather than fragmented scorecard strings.

- **Total Unique Players in Dataset**: **5,226**
- **Successfully Matched to Cricsheet UUIDs**: **5,223 (99.94%)**
- **Unmatched Players**: Exactly **3 players** (0.06%):
  1. `Deep Harian` (Associate T20I)
  2. `K Mothlhanka` (Associate T20I)
  3. `Aaqib Sulehri` (Associate T20I)

> [!NOTE]
> All IPL franchise players and top-tier international stars (e.g., Jasprit Bumrah, Heinrich Klaasen, Nicholas Pooran, Rashid Khan, Andre Russell) matched with 100% precision.

---

## 5. Data Quality & Completeness Audit

A zero-tolerance data audit was executed across `unified_ball_by_ball`:

| Validation Check | Expected | Actual Result | Status |
| :--- | :--- | :--- | :--- |
| **Missing Batters** | 0 nulls | **0 nulls** | **Pass** |
| **Missing Bowlers** | 0 nulls | **0 nulls** | **Pass** |
| **Missing Total Runs** | 0 nulls | **0 nulls** | **Pass** |
| **Missing Venues** | 0 nulls | **0 nulls** | **Pass** |
| **Duplicate Delivery Keys** | 0 duplicates | **0 duplicates** | **Pass** |
| **Innings Range Validity** | 1 to 4 | 1 to 4 | **Pass** |

---

## 6. Cloudflare Notice & Manual Steps for Remaining Leagues

As per the project rules:  
> *"If any download is blocked or a source is unavailable, tell me and give me manual steps. Do not invent data."*

### What Happened
Direct programmatic downloads from `cricsheet.org/downloads/` return Cloudflare Turnstile anti-bot challenge pages (`<title>One moment, please...</title>`) when accessed via scripts. We successfully ingested **IPL**, **T20Is**, **people.csv**, and **match_info** via the HuggingFace Cricsheet mirror.

### How to Add Remaining Leagues (BBL, PSL, CPL, SA20, ILT20, The Hundred, LPL, Blast)
If you wish to ingest the remaining 8 domestic leagues:
1. Open your web browser (Chrome, Edge, or Firefox).
2. Click and download the clean CSV zip archives directly:
   - **BBL (Big Bash)**: [https://cricsheet.org/downloads/bbl_csv2.zip](https://cricsheet.org/downloads/bbl_csv2.zip)
   - **PSL (Pakistan)**: [https://cricsheet.org/downloads/psl_csv2.zip](https://cricsheet.org/downloads/psl_csv2.zip)
   - **CPL (Caribbean)**: [https://cricsheet.org/downloads/cpl_csv2.zip](https://cricsheet.org/downloads/cpl_csv2.zip)
   - **SA20 (South Africa)**: [https://cricsheet.org/downloads/sat_csv2.zip](https://cricsheet.org/downloads/sat_csv2.zip)
   - **ILT20 (UAE)**: [https://cricsheet.org/downloads/ilt_csv2.zip](https://cricsheet.org/downloads/ilt_csv2.zip)
   - **The Hundred**: [https://cricsheet.org/downloads/hundred_csv2.zip](https://cricsheet.org/downloads/hundred_csv2.zip)
   - **LPL (Lanka)**: [https://cricsheet.org/downloads/lpl_csv2.zip](https://cricsheet.org/downloads/lpl_csv2.zip)
   - **T20 Blast (England)**: [https://cricsheet.org/downloads/t20b_csv2.zip](https://cricsheet.org/downloads/t20b_csv2.zip)
3. Save the `.zip` files into `d:/crick/data/raw/`.
4. Our automated pipeline `src/ingestion/build_duckdb.py` will unpack and append them in one click.

---

## 7. Venue Lookup Table Template (`venue_lookup.csv`)

The top 40 venues by match volume have been computed and exported to:  
📁 **[`d:/crick/data/raw/venue_lookup_template.csv`](file:///d:/crick/data/raw/venue_lookup_template.csv)**  
*(Also mirrored at [`d:/crick/data/processed/venue_lookup.csv`](file:///d:/crick/data/processed/venue_lookup.csv))*

### Sample Top 10 Venues:
| Venue Name | Total Matches | Avg 1st Inn Score | Chasing Win % | Boundary Size (Suggested) |
| :--- | :--- | :--- | :--- | :--- |
| **Dubai International Cricket Stadium** | 168 | 152.4 | 55.4% | `medium` |
| **Al Amerat Cricket Ground, Oman** | 129 | 144.8 | 48.1% | `medium` |
| **Eden Gardens, Kolkata** | 98 | 164.2 | 56.1% | `medium` |
| **Wankhede Stadium, Mumbai** | 114 | 169.5 | 53.5% | `small` |
| **M Chinnaswamy Stadium, Bengaluru** | 94 | 166.8 | 54.3% | `small` |
| **Harare Sports Club** | 82 | 156.1 | 47.6% | `medium` |
| **Feroz Shah Kotla / Arun Jaitley** | 86 | 162.7 | 53.5% | `small` |
| **MA Chidambaram Stadium, Chepauk** | 85 | 158.4 | 45.9% | `medium` |
| **Sheikh Zayed Stadium, Abu Dhabi** | 82 | 149.2 | 51.2% | `large` |
| **Rajiv Gandhi International, Hyderabad** | 77 | 161.0 | 52.0% | `medium` |

You can inspect or adjust the `boundary_size_manual` column anytime.

---

## 8. Checkpoint for Approval

Phase 1 data ingestion, normalization, player mapping, and quality checks are complete and fully operational in DuckDB.

Please confirm approval to proceed to **Phase 2: Derived Features** (calculating second-innings target pressure, runs required, balls remaining, RRR, match phases, region tags, dew proxies, and top-4 opposition strength flags).
