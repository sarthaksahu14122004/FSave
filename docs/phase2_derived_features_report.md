# Phase 2: Derived Features & Match State Machine Report
## Franchise Scouting and Auction Valuation Engine (FSAVE)

**Project Stage**: Phase 2 Complete — Awaiting Approval  
**Primary Database Table**: `deliveries_enhanced` in `d:/crick/data/processed/cricket.duckdb` (1,115,689 rows)  
**Sample Extract**: [`d:/crick/outputs/phase2_sample_derived_features.csv`](file:///d:/crick/outputs/phase2_sample_derived_features.csv)  

---

## 1. Executive Summary

Phase 2 computes the contextual pressure state for every legal and non-legal delivery across our 1.115 million ball dataset. In modern T20 cricket, a dot ball bowled in the Powerplay carries vastly different tactical weight than a dot ball defending 12 in the 20th over. 

By modeling dynamic chase state variables (`runs_required`, `balls_remaining`, `wickets_in_hand`, `required_run_rate`), phase partitions, regional travel conditions, and opposition quality tags, the dataset is primed for Phase 3's Situation Success Model.

---

## 2. Match State Machine Formulations

### A. Second Innings Chase Pressure (Ball-by-Ball)

For every ball in innings 2, the exact state of the match is updated dynamically using window functions partitioned by `(match_id, innings)` ordered by `(over, ball)`:

$$\text{Target} = \text{Innings 1 Total Runs} + 1 \quad (\text{or official target from Match Info for DLS})$$

$$\text{Runs Required} = \max(0, \text{Target} - \text{Runs Scored So Far})$$

$$\text{Balls Remaining} = \max(0, 120 - \text{Legal Balls Bowled})$$

$$\text{Wickets in Hand} = \max(0, 10 - \text{Cumulative Wickets Fallen})$$

$$\text{Required Run Rate (RRR)} = \frac{\text{Runs Required} \times 6.0}{\text{Balls Remaining}} \quad (\text{for } \text{Balls Remaining} > 0)$$

> [!NOTE]
> **Legal Ball Precision**: Wides and no-balls do not advance the `balls_remaining` countdown. They correctly add to `runs_scored_so_far` and reduce `runs_required` while holding `balls_remaining` constant.

### B. First Innings Rate & Phase Partitioning

For innings 1, we compute the progressive scoring tempo and segment deliveries into the three canonical phases:

$$\text{Current Run Rate (CRR)} = \frac{\text{Runs Scored So Far} \times 6.0}{\text{Legal Balls Bowled}}$$

- **Powerplay**: Overs 1 to 6 (`over` 0 through 5) — Field restrictions active.
- **Middle Overs**: Overs 7 to 15 (`over` 6 through 14) — Spin strangle and strike rotation.
- **Death Overs**: Overs 16 to 20 (`over` 15 through 19) — Boundary maximization and boundary defense.

---

## 3. Condition & Environmental Features

### A. Geographic Region Categorization
Venues and host cities are parsed into five primary cricket regions:
1. **Subcontinent**: India, UAE, Sri Lanka, Pakistan, Bangladesh, Oman.
2. **Australasia**: Australia, New Zealand.
3. **Africa**: South Africa, Zimbabwe, Rwanda, Uganda, Namibia, Kenya.
4. **Caribbean**: West Indies / CPL grounds (Barbados, Trinidad, Guyana, Jamaica, St Lucia).
5. **England**: UK grounds (Lord's, Oval, Edgbaston, Trent Bridge, Old Trafford, etc.).

### B. Venue Characteristics & Dew Proxy
- **Historical Benchmark Score**: Venue average first-innings score mapped from `venue_lookup.csv` (e.g., Wankhede: 169.5, Dubai: 152.4).
- **Chasing Bias**: Venue chasing win % (e.g., Eden Gardens: 56.1%).
- **Boundary Size**: Tagged `small`, `medium`, or `large` (with user override enabled in `boundary_size_manual`).
- **Dew Proxy (`is_dew_likely`)**: Flagged for innings 2 during Day/Night matches at dew-heavy Subcontinent grounds (Mumbai, Kolkata, Bengaluru, Delhi, Dubai, Sharjah).

---

## 4. Opposition Strength Formulation

To objectively evaluate player clutch performance against elite opposition without subjective bias:
1. For every `(league, season)`, each team's win percentage is computed across completed matches:
   $$\text{Win } \% = \frac{\text{Matches Won}}{\text{Matches Played}} \times 100$$
2. Teams are ranked 1 to $N$ per season. Teams ranked **1 to 4** receive `is_top4 = 1`.
3. Deliveries are tagged with `is_bowling_team_top4` and `is_batting_team_top4`.
4. A batter's performance against top-4 bowling teams naturally excludes their own franchise.

---

## 5. Feature Audit & Distribution Breakdown

Across all **1,115,689 deliveries**:

### Match Phase Breakdown
| Phase | Completed Overs | Ball Count | Share of Total |
| :--- | :--- | :--- | :--- |
| **Middle Overs** | Overs 7–15 | **513,561** | **46.0%** |
| **Powerplay** | Overs 1–6 | **366,103** | **32.8%** |
| **Death Overs** | Overs 16–20 | **236,025** | **21.2%** |

### Geographic Region Breakdown
| Region | Ball Count | Share of Total | Key Grounds |
| :--- | :--- | :--- | :--- |
| **Subcontinent** | **388,971** | **34.9%** | Wankhede, Eden Gardens, Chinnaswamy, Dubai, Chepauk |
| **Africa** | **118,366** | **10.6%** | Wanderers, Newlands, SuperSport Park, Harare |
| **England** | **109,087** | **9.8%** | Lord's, The Oval, Edgbaston, Old Trafford |
| **Australasia** | **36,785** | **3.3%** | MCG, SCG, Adelaide Oval, Gabba, Opta Stadium |
| **Caribbean** | **29,456** | **2.6%** | Kensington Oval, Queen's Park Oval, Providence |
| **Other / Global** | **433,024** | **38.8%** | Global Associate T20I tournament grounds |

---

## 6. Sample Match State Verification

Verification against **IPL Match 1 (Match ID: `335982` - KKR vs RCB)**:
- **First Innings**: KKR scored 222/3 (Brendon McCullum 158*).
- **Target**: Correctly set to **223 runs**.
- **Second Innings State (RCB Chase)**:
  - Over 0.1: Target 223, Runs Scored 0, Runs Required 223, Balls Remaining 120, Wickets in Hand 10, **RRR = 11.15**.
  - Over 0.2 (Praveen Kumar dot ball): Target 223, Runs Required 223, Balls Remaining 119, **RRR = 11.24**.
  - Over 1.1 (Zahir Khan dismissed): Wickets in Hand drops from 10 to **9**.

---

## 7. Checkpoint for Approval

Phase 2 derived features are fully computed, indexed, and validated in DuckDB table `deliveries_enhanced`.

Please confirm approval to proceed to **Phase 3: Situation Success Model**:
- Building the configurable YAML/JSON situation library (6 bowling + 6 batting situations)
- Computing player attempts, raw success %, Bayesian shrunk % ($k=10$), Wilson 95% Confidence Intervals
- Calculating league/region baselines and player travel gaps
- Writing unit tests and showing 3 hand-verified sample match cases.
