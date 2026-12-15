# Franchise Scouting and Auction Valuation Engine (FSAVE)
## Design System & Screen Wireframes Specification

**Project**: T20 Franchise Scouting & Auction Valuation Engine  
**Target Profile**: MBA Portfolio Product (MIT Sloan / Wharton / INSEAD Analytics & Strategy Track)  
**Status**: Architecture & Design Phase — Pending Approval  

---

## 1. Design Philosophy & Aesthetic Vision

The visual language of the engine is engineered to evoke **high-performance sports analytics meets elite institutional trading terminal**. It departs radically from mundane, generic dashboard templates to deliver an immersive, tactile, and mathematically rigorous experience.

### Core Principles
1. **Mathematical Honesty**: Every percentage metric is paired with its sample size $N$, shrunk Bayesian estimate ($k=10$), and Wilson 95% Confidence Interval. Small samples ($N < 10$) trigger a prominent amber "Insufficient Data" badge.
2. **Tactile 60fps Micro-Interactions**: Hover lifts with glowing borders, cards morphing fluidly into full player profile panels via shared-element layout transitions (`layoutId`), and snap-point touch/mouse carousels.
3. **Dual-Theme Rigor**: Deep midnight charcoal for dark mode with luminescent cyan, lime, and fiery orange accents; crisp alpine white for light mode, both strictly compliant with **WCAG AA** contrast ratios ($> 4.5:1$ for text, $> 3:1$ for graphical controls).
4. **Adaptive Motion**: Full physics-driven spring animations by default, automatically falling back to clean, instantaneous fades when `prefers-reduced-motion: reduce` is detected.

---

## 2. Design Tokens & Color Palette

All styling is bound to CSS variables to guarantee zero-latency theme transitions without hydration flashes (FOUC).

```css
:root {
  /* Common Radii & Elevation */
  --radius-card: 18px;
  --radius-button: 12px;
  --radius-pill: 9999px;
  --font-display: 'Space Grotesk', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-body: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
}

/* ---------------- Dark Mode (Default) ---------------- */
[data-theme="dark"] {
  --bg-primary: #070B14;           /* Deep Midnight Canvas */
  --bg-surface: #0E1626;           /* Elevated Surface Base */
  --bg-card: rgba(18, 28, 48, 0.7);/* Glassmorphism Card Background */
  --bg-card-hover: rgba(28, 42, 70, 0.85);
  --border-subtle: rgba(255, 255, 255, 0.08);
  --border-focus: rgba(6, 182, 212, 0.6);
  --glass-specular: rgba(255, 255, 255, 0.12);

  /* Typography */
  --text-primary: #F8FAFC;         /* 98% Bright White */
  --text-secondary: #94A3B8;       /* Slate 400 */
  --text-muted: #64748B;           /* Slate 500 */

  /* Performance Accents */
  --accent-cyan: #06B6D4;          /* Core Metric & Clutch Primary */
  --accent-cyan-glow: rgba(6, 182, 212, 0.35);
  --accent-lime: #84CC16;          /* High Value / Undervalued Steal */
  --accent-lime-glow: rgba(132, 204, 22, 0.35);
  --accent-orange: #F97316;        /* High-Leverage / Travel Gap */
  --accent-rose: #F43F5E;          /* Overpriced / Risk Alert */
  --accent-amber: #F59E0B;         /* Insufficient Sample / Caution */
}

/* ---------------- Light Mode ---------------- */
[data-theme="light"] {
  --bg-primary: #F8FAFC;           /* Crisp Alpine Clean */
  --bg-surface: #FFFFFF;           /* Pure White Surface */
  --bg-card: rgba(255, 255, 255, 0.9);
  --bg-card-hover: #F1F5F9;
  --border-subtle: #E2E8F0;
  --border-focus: #0891B2;
  --glass-specular: rgba(0, 0, 0, 0.05);

  /* Typography */
  --text-primary: #0F172A;         /* Slate 900 */
  --text-secondary: #475569;       /* Slate 600 */
  --text-muted: #94A3B8;           /* Slate 400 */

  /* Performance Accents (WCAG AA Compliant on Light) */
  --accent-cyan: #0891B2;          /* Slate-friendly Cyan 600 (4.6:1) */
  --accent-cyan-glow: rgba(8, 145, 178, 0.2);
  --accent-lime: #4D7C0F;          /* Lime 700 for high contrast (4.7:1) */
  --accent-lime-glow: rgba(77, 124, 15, 0.2);
  --accent-orange: #C2410C;        /* Orange 700 (4.9:1) */
  --accent-rose: #BE123C;          /* Rose 700 (5.2:1) */
  --accent-amber: #B45309;         /* Amber 700 (4.8:1) */
}
```

### Contrast & Accessibility Matrix (WCAG 2.1 AA)
| Element | Dark Mode Ratio | Light Mode Ratio | Status |
| :--- | :--- | :--- | :--- |
| Primary Body Text | 14.8:1 (`#F8FAFC` on `#070B14`) | 15.6:1 (`#0F172A` on `#F8FAFC`) | **AAA Pass** |
| Secondary Subtitle Text | 7.2:1 (`#94A3B8` on `#070B14`) | 6.8:1 (`#475569` on `#F8FAFC`) | **AA Pass** |
| Cyan Accent Button Text | 4.8:1 (`#06B6D4` with Dark BG) | 4.6:1 (`#0891B2` with Light BG) | **AA Pass** |
| Interactive Form Inputs | 3.5:1 (Focus Ring) | 3.5:1 (Focus Ring) | **AA Pass** |

---

## 3. Typography Scale & Font Pairing

| Level | Size / Line Height | Font Family | Weight | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **Display 1** | 38px / 44px | `Space Grotesk` | Bold (700) | Main Hero Titles & Banner Numbers |
| **Heading 2** | 26px / 32px | `Space Grotesk` | Semi-Bold (600) | Screen Headers & Major Quadrants |
| **Heading 3** | 20px / 26px | `Space Grotesk` | Medium (500) | Card Titles & Situation Headers |
| **Metric Stat** | 24px / 28px | `Space Grotesk` | Bold (700) + `tabular-nums` | Win %, Auction Crores, VARP Index |
| **Body Large** | 16px / 24px | `Inter` | Regular (400) / Medium (500) | Editorial Copy & Assistant Responses |
| **Body Small** | 13px / 18px | `Inter` | Regular (400) | Table Rows, Sub-captions, Tooltips |
| **Data Mono** | 12px / 16px | `JetBrains Mono` | Medium (500) | $N=38$, 95% CI `[44.2%, 62.8%]`, Over/Ball |

---

## 4. Motion Architecture & Interaction Rules

1. **Card Hover Elevation**:
   - `transition: transform 240ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 240ms ease`
   - Transform: `translateY(-4px) scale(1.02)`
   - Border illuminates with a 1px radial gradient matching the player's role (Cyan for All-Rounder, Lime for Batter, Orange for Bowler).
2. **Shared Element Expansion (`layoutId`)**:
   - Clicking any player card expands it into the full modal/panel using Framer Motion's `layoutId="player-${playerId}"`.
   - Backdrop blurs with `backdrop-filter: blur(12px)` and dims `rgba(0,0,0,0.6)`.
   - Dismissible via `Esc`, click outside, or swipe down on mobile.
3. **Horizontal Swipe Physics**:
   - Carousels and Situation bars support frictionless trackpad gestures, touch swiping, and mouse dragging with snap alignment (`snap-x snap-mandatory`).
   - Momentum damping: `stiffness: 300, damping: 30`.
   - Fallback chevron controls with tooltips indicate keyboard navigation (`←` and `→`).
4. **Interactive D3 Wagon Wheel**:
   - Radial division into 8 classic cricket zones:
     1. Third Man (0° - 45°)
     2. Point & Cover (45° - 90°)
     3. Extra Cover / Mid-Off (90° - 135°)
     4. Long-Off / Straight (135° - 180°)
     5. Long-On / Mid-On (180° - 225°)
     6. Mid-Wicket / Cow Corner (225° - 270°)
     7. Square Leg (270° - 315°)
     8. Fine Leg (315° - 360°)
   - On load: Sectors smoothly bloom outward with staggered spring transitions.
   - On hover: Sector darkens slightly, displays floating tooltip with total runs, strike rate, boundary %, and dot ball %.
   - Filter bar: Year, opposition (Top 4 vs Rest), and venue region dynamically morph the sectors.
   - Disclaimer tag permanently visible: `"Based on tagged sample, coverage: 71.4% (Cricsheet Ball-by-Ball)"`.

---

## 5. Detailed Screen Wireframes (All 7 Screens)

### Screen 1: Home Dashboard & Hero Analytics
```
+---------------------------------------------------------------------------------------------------------+
| [CRICK-ENGINE LOGO]   T20 FRANCHISE SCOUTING & AUCTION VALUATION ENGINE      [Search ⌘K]  [Theme ☼/☾] [AI Scout] |
+---------------------------------------------------------------------------------------------------------+
|  HERO STAT STRIP (Animated Odometer Numbers)                                                             |
|  +--------------------+  +--------------------+  +--------------------+  +---------------------------+  |
|  |    1,482,910       |  |        10          |  |       3,412        |  |          ₹ 1,840 Cr       |  |
|  |  Balls Analysed    |  | Elite T20 Leagues  |  | Registered Players |  | Cumulative Auction Spend  |  |
|  +--------------------+  +--------------------+  +--------------------+  +---------------------------+  |
+---------------------------------------------------------------------------------------------------------+
|  TOP UNDERVALUED PLAYERS (Swipeable Carousel  <  > )                                                    |
|  +-------------------+  +-------------------+  +-------------------+  +-------------------+              |
|  | HEINRICH KLAASEN  |  | MOHSIN KHAN       |  | NICHOLAS POORAN   |  | SANDEEP SHARMA    |  [Drag /    |
|  | SRH | Finisher    |  | LSG | Death Pacer |  | LSG | Middle/Spin |  | RR | Swing/Death  |   Swipe ->] |
|  | Price: ₹ 5.25 Cr  |  | Price: ₹ 0.20 Cr  |  | Price: ₹ 16.00 Cr |  | Price: ₹ 0.50 Cr  |             |
|  | VARP: +48.2 runs  |  | VARP: +18.4 wkts  |  | VARP: +41.5 runs  |  | VARP: +14.2 wkts  |             |
|  | Efficiency: 9.18x |  | Efficiency: 92.0x |  | Efficiency: 2.59x |  | Efficiency: 28.4x |             |
|  | [View Profile ->] |  | [View Profile ->] |  | [View Profile ->] |  | [View Profile ->] |             |
|  +-------------------+  +-------------------+  +-------------------+  +-------------------+              |
+---------------------------------------------------------------------------------------------------------+
|  HIGH-LEVERAGE SITUATION SPOTLIGHT (Live Context Feed)                                                  |
|  +----------------------------------------------------+  +--------------------------------------------+ |
|  | Situation #1: Defending 11 in Final Over           |  | Situation #9: Chase 14 in 20th Over        | |
|  | League Average Success: 34.2% (N=482)              |  | League Average Success: 22.8% (N=395)      | |
|  | Elite Outlier: Jasprit Bumrah - 78.6% (N=28)       |  | Elite Outlier: MS Dhoni - 58.3% (N=24)     | |
|  | [Explore Situation Leaderboard ->]                 |  | [Explore Situation Leaderboard ->]         | |
|  +----------------------------------------------------+  +--------------------------------------------+ |
+---------------------------------------------------------------------------------------------------------+
```

---

### Screen 2: Situation Explorer (Clutch Leaderboard)
```
+---------------------------------------------------------------------------------------------------------+
| SITUATION EXPLORER                                                                                      |
| Filter by Category: [ (•) Bowling Situations (6) ]   [ Batting Situations (6) ]                         |
+---------------------------------------------------------------------------------------------------------+
| HORIZONTAL SITUATION CAROUSEL (Snap Swipe < >)                                                          |
| [1. Defend 11 in 20th Over]*  [2. Defend 6 off 3 balls]  [3. Defend 20 in last 2]  [4. PP 1st Over] ...   |
+---------------------------------------------------------------------------------------------------------+
| SITUATION BENCHMARK CARD: Defend 11 runs in the 20th Over (Success = Concede ≤ 10 runs)                 |
| Global Baseline: 34.2%  |  Subcontinent: 31.8%  |  Outside Subcontinent: 37.1%  |  Min Sample: N ≥ 15  |
+---------------------------------------------------------------------------------------------------------+
| REGION SPLIT TOGGLE: [ (•) Overall ]  [ Subcontinent Only ]  [ Outside Subcontinent ]  [ Day ]  [ Night]|
+---------------------------------------------------------------------------------------------------------+
| RANKED PLAYER LEADERBOARD (Sorted by Shrunk Success % with Wilson 95% Confidence Interval)              |
| Rank | Player          | Team | Role | Attempts | Raw % | Shrunk % | Wilson 95% CI Band  | Travel Gap|
|------+-----------------+------+------+----------+-------+----------+---------------------+-----------|
| #1   | Jasprit Bumrah  | MI   | Bowl |    28    | 78.6% |  66.9%   | [---●---| 59%-90% ] |   +4.2%   |
| #2   | Sunil Narine    | KKR  | All  |    22    | 72.7% |  60.7%   | [--●----| 51%-87% ] |   -2.1%   |
| #3   | Mohsin Khan     | LSG  | Bowl |    16    | 68.8% |  55.5%   | [-●-----| 44%-86% ] |   +6.8%   |
| #4   | Bhuvneshwar K.  | SRH  | Bowl |    34    | 55.9% |  51.0%   | [---●---| 39%-71% ] |   +8.5%   |
| #5   | Harshal Patel   | PBKS | Bowl |    41    | 51.2% |  47.9%   | [---●---| 36%-66% ] |   -3.4%   |
| --   | Matheesha P.*   | CSK  | Bowl |     8    | 62.5% |  46.8%   | [ *INSUFFICIENT N* ]|    N/A    |
|      | (* Note: Matheesha Pathirana attempts < 10 threshold; flagged with amber insufficient data)     |
+---------------------------------------------------------------------------------------------------------+
```

---

### Screen 3: Player Profile (Pop-Out Modal / Detail Panel via `layoutId`)
```
+---------------------------------------------------------------------------------------------------------+
| [X Close / Esc]                     PLAYER CLUTCH DOSSIER                          [Export Scout Sheet] |
+---------------------------------------------------------------------------------------------------------+
|  +-------------------+  HEINRICH KLAASEN                                                                |
|  |   [PLAYER PHOTO   |  Role: Wicketkeeper-Finisher  |  Nationality: South Africa                       |
|  |      AVATAR]      |  IPL Team: Sunrisers Hyderabad  |  Auction Price: ₹ 5.25 Cr                      |
|  +-------------------+  VARP Rank: #1 Middle-Death Spin Destroyer  |  Travel Gap: +12.4% (Subcontinent) |
+---------------------------------------------------------------------------------------------------------+
|  [ Form Trajectory ]  [ Phase Splits ]  [ Top-4 Matchups ]  [ Wagon Wheel ]*  [ Situation Matrix ]     |
+---------------------------------------------------------------------------------------------------------+
|  INTERACTIVE D3 8-ZONE WAGON WHEEL (Filters: [Season: All ▼] [Opposition: Top 4 Only ☑] [Subcontinent ☑])|
|                                                                                                         |
|                            [ Long-Off / Straight ]                                                      |
|                                  54 runs, SR 186                                                        |
|                 [ Cover / Point ]       |       [ Long-On / Mid-On ]                                    |
|                  42 runs, SR 152        |        88 runs, SR 214                                        |
|                                         |                                                               |
|          [ Third Man ]                  |                  [ Mid-Wicket / Cow ]                         |
|          18 runs, SR 128         +------+------+           142 runs, SR 248                             |
|                                  |   STUMPS    |           (62% Boundaries)                             |
|                                  +------+------+                                                        |
|                 [ Fine Leg ]            |           [ Square Leg ]                                      |
|                 36 runs, SR 175         |            64 runs, SR 192                                    |
|                                                                                                         |
|  [Coverage Badge]: "Based on tagged sample, coverage 78.4% of all balls faced (No coordinate guessing)" |
+---------------------------------------------------------------------------------------------------------+
|  SITUATION BREAKDOWN CARDS                                                                              |
|  +--------------------------------+  +--------------------------------+  +----------------------------+ |
|  | Need 30+ off last 3 overs      |  | Finisher in last 2 overs       |  | Death SR vs Top 4 Bowling  | |
|  | Success: 72.2% (N=18)          |  | Success: 68.8% (N=16)          |  | Strike Rate: 212.4 (N=184) | |
|  | Wilson CI: [49.1% - 87.5%]     |  | Wilson CI: [44.4% - 85.8%]     |  | League Average: 148.2      | |
|  +--------------------------------+  +--------------------------------+  +----------------------------+ |
|  CURATED MATCH VIDEO VERIFICATION (Opens official match replay in new tab)                              |
|  • [IPL 2024 Match 67: 15-ball 42 vs RR Death Bowling (JioCinema)](https://example.com/video1)           |
|  • [SA20 2024 Semi-Final: 74* vs Sunrisers Eastern Cape Spin Choke (SuperSport)](https://example.com/2)   |
+---------------------------------------------------------------------------------------------------------+
```

---

### Screen 4: Auction Valuation Engine (Value-vs-Price Scatter)
```
+---------------------------------------------------------------------------------------------------------+
| AUCTION VALUATION & ARBITRAGE ENGINE                                                                    |
| Filters: [Auction: 2024 Mega/Mini ▼] [Role: All ▼] [Overseas: All ▼] [Max Price Slider: ₹ 25 Cr]       |
+---------------------------------------------------------------------------------------------------------+
| VALUE (VARP) VS. INFLATION-ADJUSTED PRICE MATRIX                                                        |
|                                                                                                         |
|   VARP                                                                                                  |
|   High |   [QUADRANT 1: BARGAIN STEALS / HIGH ROI]         [QUADRANT 2: ELITE BLUE CHIPS]              |
|        |   • Mohsin Khan (₹0.2 Cr, VARP +18.4)             • Heinrich Klaasen (₹5.25 Cr, VARP +48.2)   |
|        |   • Sandeep Sharma (₹0.5 Cr, VARP +14.2)          • Jasprit Bumrah (₹12.0 Cr, VARP +56.1)     |
|        |   • Shashank Singh (₹0.2 Cr, VARP +16.8)          • Nicholas Pooran (₹16.0 Cr, VARP +41.5)    |
|        |   • Phil Salt (₹1.5 Cr, VARP +22.0)                                                           |
|        |   ------------------------------------------------+----------------------------------------   |
|        |   [QUADRANT 3: FAIR VALUE / BENCH FILLERS]        [QUADRANT 4: OVERPRICED TRAPS / AVOID]      |
|        |   • Mayank Markande (₹0.5 Cr, VARP +4.1)          • Mitchell Starc (₹24.75 Cr, VARP +14.8)    |
|        |   • Anuj Rawat (₹3.4 Cr, VARP +2.2)               • Alzarri Joseph (₹11.5 Cr, VARP -2.4)      |
|    Low |   • Tushar Deshpande (₹0.2 Cr, VARP +3.8)         • Spencer Johnson (₹10.0 Cr, VARP +1.1)     |
|        +---------------------------------------------------+------------------------------------->     |
|         ₹ 0 Cr (Base)                                       ₹ 10 Cr                           ₹ 25 Cr   |
|                                                                               Auction Price (₹ Crores)  |
+---------------------------------------------------------------------------------------------------------+
| AUCTION STRATEGY SHORTLISTS:                                                                            |
| [ GREEN SHORTLIST: TOP 5 BUYS (Max Efficiency) ]  | [ RED SHORTLIST: TOP 5 AVOID (Overpriced Risk) ]    |
| 1. Mohsin Khan (Efficiency: 92.0x, VARP +18.4)    | 1. Alzarri Joseph (Efficiency: -0.21x, Overpriced)   |
| 2. Sandeep Sharma (Efficiency: 28.4x, VARP +14.2) | 2. Spencer Johnson (Efficiency: 0.11x, Overpriced)  |
| 3. Shashank Singh (Efficiency: 84.0x, VARP +16.8) | 3. Mitchell Starc (Efficiency: 0.60x, High Premium) |
| 4. Phil Salt (Efficiency: 14.7x, VARP +22.0)      | 4. Daryl Mitchell (Efficiency: 0.72x, Premium Risk) |
| 5. Heinrich Klaasen (Efficiency: 9.18x, VARP 48.2)| 5. Shivam Mavi (Efficiency: 0.28x, Low Output)      |
+---------------------------------------------------------------------------------------------------------+
```

---

### Screen 5: Squad Builder & Gap Analysis
```
+---------------------------------------------------------------------------------------------------------+
| SQUAD BUILDER & REAL-TIME SQUAD GAP AUDITOR                                                             |
| Franchise Purse Tracker: Total ₹ 100.0 Cr | Spent: ₹ 68.5 Cr | Remaining: ₹ 31.5 Cr | Avg/Slot: ₹ 4.5 Cr |
| Squad Limit: 17/25 Players | Playing XI: 11/11 | Overseas Count: 4/4 [MAXED]                            |
+---------------------------------------------------------------------------------------------------------+
| PLAYING XI FORMATION CANVAS (Drag-and-Drop or Re-slot)                                                  |
| 1. Phil Salt [OS] (WK-Opener, ₹ 1.5 Cr)       | 7. Andre Russell [OS] (Finisher/Pace, ₹ 12.0 Cr)        |
| 2. Abhishek Sharma (Powerplay Bat, ₹ 6.5 Cr)  | 8. Axar Patel (Spin All-Rounder, ₹ 9.0 Cr)              |
| 3. Tilak Varma (Middle Order LH, ₹ 8.0 Cr)    | 9. Mohsin Khan (Death Specialist, ₹ 0.2 Cr)             |
| 4. Suryakumar Yadav (360 Anchor, ₹ 8.0 Cr)    | 10. Jasprit Bumrah [C] (Elite Pace, ₹ 12.0 Cr)          |
| 5. Heinrich Klaasen [OS] (Finisher, ₹ 5.25 Cr)| 11. Sandeep Sharma (Swing/Death, ₹ 0.5 Cr)              |
| 6. Rinku Singh (Clutch Finisher, ₹ 0.55 Cr)   | Impact Player: Ravi Bishnoi (Leg-spinner, ₹ 4.0 Cr)     |
+---------------------------------------------------------------------------------------------------------+
| LIVE GAP ANALYSIS ENGINE (Heuristic & Situation Diagnostic Rules)                                       |
| [✓] Powerplay Striking: Top-tier (Projected PP Run Rate: 9.8 RPO, 92nd percentile)                      |
| [✓] Death Overs Bowling: Bulletproof (Bumrah + Mohsin + Sandeep concede ≤ 9.2 RPO in death)             |
| [!] CRITICAL WARNING: Overseas Pace Backups Absent (0 OS Pace backups in squad; Starc/Ellis needed)    |
| [!] SQUAD VULNERABILITY: Middle Overs Spin Defense (No right-handed anchor vs SLA in overs 7-11)        |
| [RECOMMENDED BUYS UNDER ₹ 4.0 CR TO PLUG GAPS]:                                                         |
| • Noor Ahmad (₹ 1.0 Cr, Spin PP/Middle)  • Nathan Ellis (₹ 1.5 Cr, Death Bowler backup)                 |
+---------------------------------------------------------------------------------------------------------+
```

---

### Screen 6: Scout Assistant Chat Drawer (Slide-In Right Panel)
```
+-------------------------------------------------------------------+
|  [-> Slide-Out]        SCOUT ASSISTANT AI (Claude 3.5 Powered)    |
|  Mode: [ (•) Data Engine (Strict SQL/Tables) ]  [ Coach Strategy ]|
+-------------------------------------------------------------------+
|  [Scout AI]:                                                      |
|  "Welcome to the Franchise Scouting Engine. I have direct access  |
|   to 1.48M balls across 10 leagues. Ask me for situation splits,  |
|   auction efficiency, or head-to-head clutch numbers."            |
|                                                                   |
|  [Suggested Prompts]:                                             |
|  [ "Compare Klaasen vs Pooran at death vs spin" ]                 |
|  [ "Find top 3 death bowlers under ₹ 3 Cr" ]                      |
|                                                                   |
|  [User]:                                                          |
|  "Who is the best bowler to defend 11 in the 20th over in India?" |
|                                                                   |
|  [Scout AI]:                                                      |
|  "Querying DuckDB: Situation #1 (Defend 11 in Over 20, Region:   |
|   Subcontinent, Minimum N >= 10).                                 |
|                                                                   |
|   1. Jasprit Bumrah (MI)                                          |
|      • Attempts: N = 22                                           |
|      • Raw Success: 81.8% (18/22)                                 |
|      • Shrunk Bayesian %: 69.4% (k=10, Baseline=31.8%)            |
|      • Wilson 95% CI: [61.5%, 92.7%]                              |
|      • Travel Gap: +6.2% vs Outside Subcontinent                  |
|                                                                   |
|   2. Mohsin Khan (LSG)                                            |
|      • Attempts: N = 12                                           |
|      • Raw Success: 75.0% (9/12)                                  |
|      • Shrunk Bayesian %: 58.2%                                   |
|      • Wilson 95% CI: [46.8%, 91.1%]                              |
|                                                                   |
|   ⚠️ Note: Matheesha Pathirana has 6 successes in 8 attempts       |
|      (75.0%), but is flagged as INSUFFICIENT DATA (N < 10)."      |
+-------------------------------------------------------------------+
|  [ Type your scouting query...                           ] [Send] |
+-------------------------------------------------------------------+
```

---

### Screen 7: Tableau Public Embedded View
```
+---------------------------------------------------------------------------------------------------------+
| TABLEAU PUBLIC EXECUTIVE PORTFOLIO EMBED                                                                |
| Tabs: [ (•) Global League Value & Calibration Bridge ]  [ Venue Pace vs Spin Trajectory Map ]           |
+---------------------------------------------------------------------------------------------------------+
|  [TABLEAU EMBED CONTAINER - 100% Responsive, Seamless Dark/Light Frame, No Layout Shift]               |
|                                                                                                         |
|   +-------------------------------------------------------------------------------------------------+   |
|   |  IPL vs BBL vs PSL LEAGUE CONVERSION EXCHANGE RATE                                              |   |
|   |  (Bridge Analysis of Multi-League Players: Calibration Coefficient = 1.18x IPL over BBL)        |   |
|   |                                                                                                 |   |
|   |    [Interactive Tableau Dashboard with Native Dropdowns, Filters, Highlighting & Tooltips]      |   |
|   |                                                                                                 |   |
|   |    * Visualizes Runs Above Replacement vs Auction Price in Tableau Public Server                |   |
|   +-------------------------------------------------------------------------------------------------+   |
|                                                                                                         |
+---------------------------------------------------------------------------------------------------------+
| Direct Tableau Link: [Open Interactive Dashboard on Tableau Public ↗] | [Download Data Extract .hyper]  |
+---------------------------------------------------------------------------------------------------------+
```

---

## 6. End-to-End Technical Stack & Data Flow

```
[CRICSHEET JSON / CSV + AUCTION DATA + VENUE LOOKUP]
                       │
                       ▼
   ┌───────────────────────────────────────────────┐
   │ Phase 1 & 2: Ingestion, Standardization & ETL │
   │ (Python, DuckDB, Pandas, Polars)              │
   │ Output: Clean Parquet & DuckDB Tables         │
   └───────────────────────┬───────────────────────┘
                           │
                           ▼
   ┌───────────────────────────────────────────────┐
   │ Phase 3 & 4: Analytics, Situation & Valuation │
   │ • Bayesian Shrinkage (k=10) & Wilson 95% CI   │
   │ • Value Above Replacement (VARP) Engine       │
   │ • League Calibration Bridge                   │
   │ Output: Tableau .csv/.hyper & Processed DB    │
   └───────────────────────┬───────────────────────┘
                           │
            ┌──────────────┴──────────────┐
            ▼                             ▼
   ┌────────────────────────┐    ┌───────────────────────────┐
   │ FastAPI Backend Layer  │    │ Tableau Public Server     │
   │ • Read-only DuckDB     │    │ • Executive Visualizations│
   │ • Claude API (Chatbot) │    │ • Hyper Extracts          │
   └────────────┬───────────┘    └───────────────────────────┘
                │
                ▼
   ┌─────────────────────────────────────────────────────────┐
   │ Phase 5: Premium Interactive Web Dashboard              │
   │ • Next.js 14 / TypeScript / Tailwind CSS / Radix UI     │
   │ • Framer Motion (Shared-element layoutId & Gestures)    │
   │ • D3.js Custom 8-Zone Wagon Wheel & Recharts            │
   │ • Scout Assistant Drawer with streaming SSE             │
   └─────────────────────────────────────────────────────────┘
```

---

## 7. Immediate Next Steps & Decision Checkpoints

To proceed in orderly phases as requested:
1. **User Approval**: Review this Design System and the 7-screen wireframes.
2. **Phase 1 Kickoff**: Download free Cricsheet data (IPL + 9 global T20 leagues + player register), build ingestion pipeline into DuckDB, map cross-league IDs, and generate the Phase 1 Data Quality Report.
3. **Venue & Boundary Template**: Deliver `venue_lookup.csv` with the top 40 venues for boundary classification.
