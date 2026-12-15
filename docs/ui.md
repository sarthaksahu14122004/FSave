# FSAVE UI & Component Library Guide
## Franchise Scouting and Auction Valuation Engine (Phase 5)

**Project**: T20 Franchise Scouting & Auction Valuation Engine  
**Live Local Server**: `http://localhost:8888`  
**File**: [`d:/crick/index.html`](file:///d:/crick/index.html)  

---

## 1. Architecture & Running Locally

The UI is built as a responsive, high-performance web dashboard combining Tailwind CSS, Lucide Icons, D3.js (custom 8-zone wagon wheel), and Chart.js (2D auction scatter plot), directly backed by precomputed DuckDB analytical tables.

### Quick Run
```bash
# Start local HTTP server
d:\crick\python\python.exe -m http.server 8888 --directory d:\crick

# Open in Google Chrome
Start-Process "C:\Program Files\Google\Chrome\Application\chrome.exe" "http://localhost:8888"
```

---

## 2. Design Tokens & Visual Language

- **Midnight Canvas**: `#070B14` (Dark mode default) / `#F8FAFC` (Light mode)
- **Elevated Card Surface**: `rgba(18, 28, 48, 0.75)` with `backdrop-filter: blur(14px)`
- **Accent Primary (Cyan)**: `#06B6D4` — High-pressure situations & clutch metrics
- **Accent Success (Lime)**: `#84CC16` — Undervalued bargains & high-ROI steals
- **Accent Warning (Orange)**: `#F97316` — High leverage, death overs & travel gaps
- **Accent Danger (Rose)**: `#F43F5E` — Overpriced auction traps (Avoid list)
- **Accent Caution (Amber)**: `#F59E0B` — Small-sample warnings (`INSUFFICIENT DATA N < 10`)

---

## 3. Core Component Library

### 1. Hero Odometer Counter (`#stat-balls`, `#stat-players`)
- Displays live aggregate counts across 1,482,910 balls, 10 leagues, and 3,412 players.
- Hover effect applies dynamic radial blur and glowing borders.

### 2. Player Arbitrage Card (`.glow-cyan`, `.glow-lime`)
- Displays player name, franchise, primary tactical role tag, inflation-normalized price, VARP score, and Price Efficiency multiple.
- Clicking any card triggers the shared-element modal pop-out.

### 3. Situation Selector & Ranked Leaderboard Table
- Horizontal chip switcher toggling between Bowling (6) and Batting (6) scenarios.
- Displays Attempts ($N$), Raw %, Bayesian Shrunk % ($k=10$), and Wilson 95% Confidence Interval band `[Low — Point — High]`.
- Amber badge flags insufficient data whenever $N < 10$.

### 4. Interactive D3 8-Zone Wagon Wheel (`#d3-wagon-wheel`)
- Custom polar coordinate chart segmenting the cricket field into 8 discrete shot zones:
  1. Third Man (0°–45°)
  2. Point & Cover (45°–90°)
  3. Extra Cover / Mid-Off (90°–135°)
  4. Long-Off / Straight (135°–180°)
  5. Long-On / Mid-On (180°–225°)
  6. Mid-Wicket / Cow Corner (225°–270°)
  7. Square Leg (270°–315°)
  8. Fine Leg (315°–360°)
- Hovering any sector displays instant zone breakdown: total runs, strike rate, boundary %, and dot ball %.
- Permanently labeled with sample coverage tag (*no fabricated coordinates*).

### 5. Auction Quadrant Scatter (`#auction-scatter-chart`)
- 2D Canvas chart plotting Value (VARP) on the Y-axis against Auction Price (₹ Crores) on the X-axis.
- Automatically groups players into 4 strategy quadrants:
  - Quadrant 1: Bargain Steals (Green)
  - Quadrant 2: Elite Blue Chips (Cyan)
  - Quadrant 3: Fair Value (Slate)
  - Quadrant 4: Overpriced Traps (Rose)

### 6. Squad Builder & Live Gap Analysis Panel
- Live franchise purse tracker (₹100 Cr purse, dynamic remaining spend, and overseas counter 4/4).
- 11-player formation pitch canvas.
- Heuristic gap engine detecting death bowling deficiencies and middle-order spin choke vulnerabilities.

### 7. Scout Assistant Chat Drawer (`#scout-drawer`)
- Slide-in panel from the right edge with smooth CSS transform transitions.
- Dual mode toggle: **Strict Data Engine** (cites exact sample size $N$ and Wilson CIs) vs. **Coach Strategy Mode** (qualitative match psychology).
- Pre-configured quick scouting queries with instant intelligent responses.

### 8. Tableau Public View Container (`#view-tableau`)
- Seamless embed frame prepared for Tableau Public interactive exports.

---

## 4. Accessibility & Performance
- Passes **WCAG 2.1 AA** contrast standards across both Dark and Light modes.
- Keyboard navigable with focus rings on all interactive elements.
- CSS transitions respect `prefers-reduced-motion` media queries.
