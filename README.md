# FSAVE — Franchise Scouting & Auction Valuation Engine

**An empirical cricket analytics and franchise decision-support platform for T20 player scouting, clutch-performance analysis, auction valuation, and squad construction.**

FSAVE brings together player and match data, situation-specific performance rankings, auction-price analysis, and a squad-building workflow in one interactive dashboard. The application is designed to help analysts explore not only *how a player performs*, but also *when they perform, what role they fill, and whether their auction price represents value relative to the modelled contribution*.

> **Project:** FSAVE — Franchise Scouting & Auction Valuation Engine  
> **Dashboard version shown in screenshots:** V3.0  
> **Auction context shown in screenshots:** 2026 Abu Dhabi Auction  
> **Repository:** https://github.com/sarthaksahu14122004/FSave  
> **Live deployment shown in screenshots:** https://fsave.onrender.com

---

## Table of Contents

- [1. Project Overview](#1-project-overview)
- [2. Problem Statement](#2-problem-statement)
- [3. Objectives](#3-objectives)
- [4. Major Features](#4-major-features)
- [5. Dashboard Modules](#5-dashboard-modules)
  - [5.1 Overview Dashboard](#51-overview-dashboard)
  - [5.2 Situation Matrix — Clutch Performance](#52-situation-matrix--clutch-performance)
  - [5.3 Auction Valuation Engine](#53-auction-valuation-engine)
  - [5.4 Player Value Quadrants](#54-player-value-quadrants)
  - [5.5 Auction Bargains and Overpriced Risks](#55-auction-bargains-and-overpriced-risks)
  - [5.6 Squad Builder](#56-squad-builder)
  - [5.7 Squad Gap and Viability Analysis](#57-squad-gap-and-viability-analysis)
  - [5.8 Player Lookup and Dossier Workflow](#58-player-lookup-and-dossier-workflow)
  - [5.9 Tableau Hub and AI Scout Assistant](#59-tableau-hub-and-ai-scout-assistant)
- [6. Analytical Methodology](#6-analytical-methodology)
- [7. Key Metrics and Terminology](#7-key-metrics-and-terminology)
- [8. Technology Stack](#8-technology-stack)
- [9. System Architecture](#9-system-architecture)
- [10. Repository Structure](#10-repository-structure)
- [11. Data Workflow](#11-data-workflow)
- [12. Installation and Local Setup](#12-installation-and-local-setup)
- [13. Running the Frontend](#13-running-the-frontend)
- [14. Python Analytics and Data Pipeline](#14-python-analytics-and-data-pipeline)
- [15. Environment Variables and API Security](#15-environment-variables-and-api-security)
- [16. Deployment on Render](#16-deployment-on-render)
- [17. Testing and Validation](#17-testing-and-validation)
- [18. Data Quality, Limitations, and Responsible Interpretation](#18-data-quality-limitations-and-responsible-interpretation)
- [19. Troubleshooting](#19-troubleshooting)
- [20. Future Enhancements](#20-future-enhancements)
- [21. Contributing](#21-contributing)
- [22. License](#22-license)
- [23. Disclaimer](#23-disclaimer)

---

## 1. Project Overview

Professional cricket scouting and franchise auction planning require a combination of historical performance analysis, role assessment, match-context evaluation, price comparison, and squad strategy. A player who performs well in one situation may not necessarily be the best option in another. Likewise, a high auction price does not automatically mean that a player is the most valuable selection for a particular franchise.

**FSAVE (Franchise Scouting & Auction Valuation Engine)** is built to support these decisions through an interactive cricket analytics dashboard. Its main areas are:

1. **Overview:** a high-level summary of the data and analytical framework.
2. **Situation Matrix:** player rankings for defined high-pressure T20 match scenarios.
3. **Auction Valuation:** comparison of modelled player contribution with auction price.
4. **Squad Builder:** construction of a playing XI from a player catalogue, with role and squad viability feedback.
5. **Tableau Hub:** a dedicated dashboard/navigation area for analytical reporting.
6. **Scout AI:** an AI-assisted scouting entry point shown in the interface.

The screenshots included in this repository document the visible V3.0 interface and its principal workflows. The numbers and labels shown in screenshots are displayed as application figures; they should be interpreted in the context of the selected data, auction dataset, and model assumptions.

### At a glance

The overview screenshot displays the following project-level figures:

| Dashboard indicator | Value displayed |
|---|---:|
| Deliveries ingested | 1,115,689 |
| Historical coverage shown | 2008–2026 |
| Unique players evaluated | 5,226 |
| Cricsheet match share displayed | 99.94% |
| Clutch pressure scenarios | 12 |
| Auction capital modelled | ₹1,250+ Cr |
| Auction context | 2026 Abu Dhabi Auction |
| Squad budget context | ₹125 Cr cap |

These are values visible in the supplied application screenshots, not independently audited claims. They may change as the data and application are updated.

## 2. Problem Statement

Franchise selection is a multi-dimensional decision. Conventional scorecards and aggregate averages are useful starting points, but they can hide important differences between match situations, player roles, sample sizes, and auction prices.

Common challenges include:

- **Recency bias:** a recent performance or short tournament can dominate perception even when a longer record suggests a different level of ability.
- **Context-free statistics:** aggregate strike rate, average, economy, or wicket totals do not always explain performance under a specific match requirement.
- **Small-sample distortion:** a player may have a very high success percentage after only a few attempts.
- **Cross-condition comparison:** performance can vary across subcontinents, overseas conditions, venues, and opposition.
- **Auction-price inefficiency:** a player's purchase price may be high or low relative to the contribution estimated by an analytical model.
- **Squad imbalance:** selecting individually strong players does not guarantee that a team has enough bowling options, role coverage, or a valid overseas-player combination.
- **Fragmented workflows:** player research, price analysis, match-situation evaluation, and squad construction are often handled separately.

FSAVE addresses these challenges by combining situation-specific rankings, statistical caution indicators, auction value analysis, and squad viability checks in one interface.

## 3. Objectives

The project aims to:

1. Organize large-scale T20 delivery and player information for repeatable analysis.
2. Evaluate players in defined high-leverage match situations rather than relying only on aggregate statistics.
3. Reduce the impact of small samples through statistical shrinkage and confidence intervals.
4. Compare performance across global and regional/condition-based baselines.
5. Estimate player contribution using a common valuation framework.
6. Compare modelled contribution with auction cost to identify potential value buys and valuation risks.
7. Help users construct a balanced playing XI within a specified squad budget.
8. Identify tactical gaps and squad-composition risks.
9. Present results through an interactive dashboard and scouting-oriented workflows.
10. Provide a foundation for AI-assisted player research and reporting.

## 4. Major Features

| Feature | Description |
|---|---|
| Overview dashboard | Summarizes data volume, player coverage, pressure scenarios, and auction capital. |
| Situation Matrix | Ranks players in selected high-pressure T20 situations. |
| Bayesian shrinkage | Adjusts raw success rates toward a baseline to reduce extreme small-sample results. |
| Wilson confidence intervals | Displays uncertainty around observed proportions where supported by sample size. |
| Minimum sample warning | Flags scenario results with fewer than the configured minimum attempts. |
| Regional comparison | Shows global, subcontinent, and outside-subcontinent baselines in the scenario interface. |
| Travel-gap indicator | Displays a travel/condition gap field where data is available. |
| Auction valuation | Compares modelled player value with observed auction price. |
| Value quadrants | Groups players into bargain, elite, fair-value, and overpriced categories. |
| Price efficiency / ROI | Displays a model-to-price efficiency indicator. |
| Priority value buys | Highlights players with high modelled value relative to purchase price. |
| Overpriced traps | Highlights players whose price appears high relative to modelled contribution. |
| Player catalogue | Provides a searchable list of players for squad construction. |
| Playing XI builder | Allows users to add, remove, and reorder players in an XI. |
| Squad filters | Filters the catalogue by role, nationality, and status, as shown in the UI. |
| Squad viability | Displays squad strengths, tactical gaps, and a viability indicator. |
| Player lookup | Provides a global player search entry point. |
| Tableau Hub | Provides a dedicated navigation area for reporting/visualization workflows. |
| Scout AI | Provides an AI-assisted scouting interface entry point, subject to configured integration. |

---

## 5. Dashboard Modules

### 5.1 Overview Dashboard

The Overview page is the main landing area of FSAVE. It introduces the analytical framework and presents high-level indicators about the dataset, player coverage, pressure scenarios, and auction capital.

The screenshot shows:

- A V3.0 / 2026 Abu Dhabi Auction identifier.
- A project description focused on empirical VARP, multi-league calibration bridges, and Bayesian shrinkage clutch modelling.
- Navigation to Overview, Situation Matrix, Auction Valuation, Squad Builder, and Tableau Hub.
- A player lookup field.
- An Ask Scout AI control.
- Summary cards for deliveries ingested, unique players evaluated, clutch scenarios, and auction capital modelled.
- A statistical-rigor panel referring to Wilson 95% confidence intervals, travel-gap penalties, minimum sample sizes, and a shrinkage parameter.

The Overview page also surfaces shortcuts to the clutch matrix, auction analysis, and squad-building workflow.

**Screenshot — Overview dashboard**

![FSAVE Overview Dashboard](docs/screenshots/01-overview-dashboard.webp)

### 5.2 Situation Matrix — Clutch Performance

The Situation Matrix is designed to compare player performance in specific high-pressure T20 situations. Instead of asking only whether a player has a strong overall record, it asks how the player performs when a particular match requirement occurs.

The supplied screenshots show scenario examples including:

1. Defend 11 in the last over.
2. Defend 6 off the last 3 balls.
3. Defend 20 in the last 2 overs.
4. First over of the powerplay.
5. Death overs versus a set batter.
6. Middle overs with required run rate below 8.

The overview describes a total of 12 clutch-pressure scenarios. The screenshots show a scenario selector, a minimum sample indicator, and a ranked performer table.

#### Scenario-level information

The visible table includes fields such as:

- Rank.
- Player.
- Origin / country.
- Attempts (N).
- Raw success percentage.
- Shrunk success percentage.
- Wilson 95% confidence interval.
- Travel gap.
- Team win percentage.

Users can switch between all players, Indian players, and overseas players, and search within the selected situation.

#### Why this matters

A raw success rate of 100% may look impressive, but it can be misleading when it is based on only three, four, or five attempts. FSAVE's displayed shrinkage and sample warnings are intended to make that uncertainty more visible.

The screenshots show warnings such as **INSUFFICIENT (N < 10)** for players below the displayed minimum sample threshold. Where enough observations exist, the interface can show a confidence interval.

**Screenshot — Situation Matrix player ranking**

![Situation Matrix player ranking](docs/screenshots/07-situation-matrix-ranking.webp)

**Screenshot — Situation Matrix scenario comparison**

![Situation Matrix scenario comparison](docs/screenshots/08-situation-matrix-scenario.webp)

### 5.3 Auction Valuation Engine

The Auction Valuation module compares player prices with the modelled value assigned by the FSAVE framework.

The screenshot shows an auction context labelled **Abu Dhabi Auction (Dec 16, 2025)** and filters for:

- All Players.
- Indian Domestic.
- Overseas Only.

It also includes a search field for player, team, or trade details.

The main visualization is a value-versus-price classification plot. Players are distributed across four conceptual quadrants:

1. **Undervalued Steals (High VARP / Low Cost):** players with high modelled contribution relative to price.
2. **Elite Blue Chips:** players with high modelled value and a premium price.
3. **Replacement Level Baseline:** players whose modelled contribution is near the baseline.
4. **Valuation Traps (Overpriced):** players whose auction price appears high relative to modelled contribution.

Selecting a plotted point is intended to reveal a player dossier. The screenshot's example dossier displays player name, nationality, role, franchise, auction price, total VARP, and price efficiency.

**Screenshot — Auction valuation and value quadrants**

![Auction valuation value quadrants](docs/screenshots/02-auction-valuation.webp)

### 5.4 Player Value Quadrants

The quadrant visualization provides a quick way to interpret the relationship between player value and auction cost.

| Quadrant | Intended interpretation | Scouting use |
|---|---|---|
| Undervalued Steals | High modelled contribution at relatively low cost | Identify potential high-efficiency purchases |
| Elite Blue Chips | High modelled contribution with premium cost | Evaluate whether the premium is justified |
| Fair Value / Retained | Price and modelled contribution are comparatively aligned | Review retention or replacement decisions |
| Valuation Traps | High cost relative to modelled contribution | Investigate price risk and alternative options |

The classification is a model-based analytical view. It should be considered alongside role requirements, player availability, squad composition, and uncertainty.

### 5.5 Auction Bargains and Overpriced Risks

The screenshots show two side-by-side lists:

- **Priority Value Buys** — players highlighted for high VARP relative to rupee cost.
- **High Risk / Overpriced Traps** — players highlighted for negative or weak value relative to the displayed purchase price.

The lists include player name, country, team, role, VARP, auction price, and a price-efficiency/ROI figure.

These panels are intended to make the valuation output actionable: users can identify players worth further scouting and players whose auction cost deserves closer review.

**Screenshot — Auction ROI and value-risk panels**

![Auction ROI and value-risk panels](docs/screenshots/06-auction-roi-insights.webp)

### 5.6 Squad Builder

The Squad Builder turns player evaluation into a team-construction workflow.

The supplied screenshot shows:

- An **Official Playing 11 Sheet** with 11/11 positions set.
- A player catalogue showing 464 available players in the captured view.
- Drag-and-drop interaction to place players into the XI or reorder the batting order.
- Player cards with nationality, status, role, franchise/unsold information, VARP, and price.
- Controls to remove players from the playing XI.
- A player search field.
- Filters for role, nationality, and status.
- Add-player controls in the catalogue.

The builder is designed to help users move from a list of individually attractive players to a coherent playing combination.

**Screenshot — Playing XI and player catalogue**

![FSAVE Squad Builder playing XI](docs/screenshots/03-squad-builder-playing-xi.webp)

### 5.7 Squad Gap and Viability Analysis

The Squad Builder screenshot also shows an **Algorithmic Squad Gap & Viability Analysis** panel.

The displayed panel includes:

- A squad viability score.
- Identified tactical gaps and risks.
- Squad strengths and assets.
- Remaining purse information.
- Bowling-depth warnings.
- Overseas-quota compliance.
- Batting-core balance.
- Wicketkeeper coverage.
- Cumulative VARP summary.

The screenshot gives examples of messages such as a remaining purse warning, a bowling-depth deficit, overseas quota compliance, a balanced batting core, and wicketkeeper coverage.

These messages are intended to help users detect structural weaknesses that may not be obvious from the individual player list. The exact rules and thresholds should be interpreted according to the implementation and configured competition rules.

**Screenshot — Squad analysis and tactical recommendations**

![Squad gap and viability analysis](docs/screenshots/04-squad-builder-analysis.webp)

### 5.8 Player Lookup and Dossier Workflow

The top navigation includes a global player lookup field. The auction valuation visualization also indicates that clicking a player point opens a complete dossier.

The visible player details across the supplied screenshots include:

- Player name.
- Nationality / origin.
- Role.
- Franchise or team.
- Auction price.
- VARP.
- Price efficiency / ROI.
- Situation-specific performance fields where applicable.

The intention is to allow users to move from a high-level chart or ranking to a more detailed player evaluation without losing the context of the selected analysis.

### 5.9 Tableau Hub and AI Scout Assistant

The navigation bar includes **Tableau Hub** and **Ask Scout AI**.

**Tableau Hub:** The supplied interface confirms a dedicated navigation item for Tableau Hub. The exact data connections, published workbooks, or export behavior should be documented once verified in the implementation.

**Scout AI:** The interface includes Ask Scout AI and a floating Scout AI control. This indicates an AI-assisted scouting entry point. Its available functions depend on the configured provider integration, API access, prompt design, and data passed to the assistant.

AI-generated explanations should be treated as assistance for exploring the available information, not as a replacement for the underlying statistical calculations. Provider API credentials must be stored server-side and must not be embedded in browser-delivered code.

---

## 6. Analytical Methodology

This section explains the analytical concepts visible in the dashboard. The exact implementation, equations, calibration data, and model validation should be checked against the corresponding source code and technical documentation.

### 6.1 Situation-Based Performance

Each pressure scenario defines a specific match condition. The system can then identify relevant player opportunities and calculate the observed outcome rate.

For a binary success/failure outcome:

\[
\text{Raw Success Rate} = \frac{\text{Successful Attempts}}{\text{Total Attempts}}
\]

The raw rate is informative, but its reliability depends on the number of attempts. A 100% success rate from four attempts is not equivalent to a 100% success rate from forty attempts.

### 6.2 Bayesian Shrinkage

The interface displays Bayesian shrinkage with a parameter labelled `k = 10`. Shrinkage is a statistical technique that pulls estimates based on limited observations toward a broader baseline.

A common conceptual form is:

\[
\text{Shrunk Estimate} =
\frac{n}{n+k}(\text{Observed Rate}) +
\frac{k}{n+k}(\text{Prior Baseline})
\]

where:

- \(n\) is the number of observed attempts.
- \(k\) controls the strength of shrinkage.
- Prior Baseline is the reference success rate.

This equation illustrates the general idea; use the exact formula and prior specified by the implementation when reproducing FSAVE results.

### 6.3 Wilson Confidence Interval

The UI refers to a Wilson 95% confidence interval for proportion estimates. Confidence intervals communicate uncertainty around an observed success rate.

The dashboard screenshots show that players below the minimum sample threshold may receive an insufficient-sample warning rather than a confidence interval. This is important because small samples can produce unstable rankings.

### 6.4 Regional and Condition Baselines

The Situation Matrix displays Global Baseline, Subcontinent, and Outside Subcontinent comparison values. These views can help users understand whether a player's observed performance differs across broad conditions.

Regional comparisons should be interpreted carefully: differences may reflect opposition, venues, role, sample composition, and data availability, not only travel or environmental effects.

### 6.5 VARP and Auction Value

The application uses the term **VARP** in player cards, valuation panels, and auction comparisons. It is presented as a modelled player-value contribution measure.

The exact expansion, units, formula, replacement baseline, and calibration method should be taken from the model implementation or project methodology document. This README does not invent a formula for VARP.

### 6.6 Price Efficiency / ROI

The interface displays a price-efficiency or ROI-style value alongside VARP and auction price. At a conceptual level, this is intended to express modelled contribution relative to the cost paid.

The exact calculation and scaling must be verified in the code. In particular, a displayed multiplier should not be interpreted as a financial return or guaranteed future performance.

---

## 7. Key Metrics and Terminology

| Term | Meaning in the interface |
|---|---|
| Deliveries Ingested | Number of ball-by-ball delivery records represented in the dashboard summary. |
| Unique Players Evaluated | Number of distinct players represented in the evaluation dataset. |
| Clutch Pressure Scenarios | Number of defined match-situation scenarios in the analysis. |
| Attempts (N) | Number of observations used for a player's scenario-level estimate. |
| Raw % | Observed success percentage before shrinkage. |
| Shrunk % | Adjusted percentage after shrinkage toward a prior/baseline. |
| Wilson 95% CI | Wilson confidence interval for an observed proportion, where shown. |
| Minimum Sample | Minimum number of observations required by the displayed scenario rules. |
| Global Baseline | Reference performance level across the selected global dataset. |
| Subcontinent | Reference performance level for the selected subcontinent grouping. |
| Outside Subcontinent | Reference performance level outside the subcontinent grouping. |
| Travel Gap | A displayed contextual comparison field; exact definition depends on implementation. |
| VARP | FSAVE's displayed modelled player-value metric; consult model documentation for its precise definition. |
| Price Efficiency / ROI | Displayed value-to-price efficiency indicator; exact formula is implementation-specific. |
| Value Quadrant | Classification of players based on modelled value and auction cost. |
| Squad Viability | Dashboard indicator summarizing squad composition and identified constraints. |
| Overseas Quota | Competition-specific limit on overseas players in the selected squad/playing XI. |

---

## 8. Technology Stack

The project combines a browser-based frontend with Python-oriented analytics and data processing. The following technologies are described in the project materials and repository setup; confirm actual package usage against the dependency manifests.

| Layer | Technology | Purpose |
|---|---|---|
| Frontend framework | React | Component-based user interface |
| Language | TypeScript | Typed frontend development |
| Build tooling | Vite | Local development and production bundling |
| Styling | Tailwind CSS | Utility-first interface styling |
| Data engineering | Python | Ingestion, transformation, and analytical workflows |
| Data manipulation | Pandas, NumPy | Tabular and numerical processing |
| Statistical computing | SciPy / Statsmodels, where used | Statistical methods and analysis |
| Analytical query engine | DuckDB, where used | Analytical data querying |
| Visualization | D3.js / charting components, where used | Interactive analytical visualizations |
| UI components | Radix UI / shadcn-style components, where installed | Accessible interface primitives |
| Motion | Framer Motion, where installed | Interface animation |
| AI integration | Provider API documented by the implementation | Scout assistant functionality, subject to secure server-side configuration |
| Deployment | Render | Hosting shown in the supplied live-site screenshot |

**Source of truth:** use `frontend/package.json`, Python dependency manifests, and actual imports to establish the packages required by the current commit. A technology mentioned in an earlier project description is not proof that it is currently installed or deployed.

---

## 9. System Architecture

The logical architecture can be represented as follows:

```text
                 +--------------------------------+
                 |              User              |
                 | Analyst / Scout / Strategist   |
                 +---------------+----------------+
                                 |
                                 v
                 +--------------------------------+
                 |       FSAVE Web Dashboard      |
                 |       React + TypeScript       |
                 |           Vite                 |
                 +---------------+----------------+
                                 |
                    UI state / data access / API
                                 |
                 +---------------+----------------+
                 |                                |
                 v                                v
      +----------------------+        +----------------------+
      | Analytical Data      |        | AI Scout Assistant   |
      | JSON / processed     |        | Server-side provider |
      | datasets / API       |        | integration, if set  |
      +----------+-----------+        +----------------------+
                 |
                 v
      +------------------------------+
      | Python Analytics / Pipeline  |
      | Ingestion / Features / Models|
      | Statistical evaluation       |
      +---------------+--------------+
                      |
                      v
      +------------------------------+
      | Data and Analytical Storage  |
      | Raw / Processed / Outputs    |
      | DuckDB or other configured   |
      | storage, where implemented   |
      +------------------------------+
```

This is a logical view of the project, not a claim that every box is a separately deployed network service. A static frontend may load bundled data directly. A Python API, scheduled worker, or AI proxy should only be described as operational after its entry point and deployment configuration are verified.

---

## 10. Repository Structure

The repository contains frontend, data, Python, scripts, research, and output areas. The structure below is a guide; use the actual current Git tree to confirm exact subfolders and file names.

```text
FSave/
│
├── data/                    # Source and/or processed cricket datasets
├── docs/                    # Documentation and screenshots
│   └── screenshots/         # README screenshots included in this package
├── frontend/                # React + TypeScript + Vite application
│   ├── public/               # Static assets, if present
│   ├── src/                  # Frontend source
│   │   └── data/             # Frontend data assets, if present
│   ├── package.json          # Frontend scripts and dependencies
│   └── ...                   # Vite / TypeScript configuration
├── logs/                    # Logs, if used by local workflows
├── node/                    # Node-related components or scripts, if present
├── notebooks/               # Research and exploratory analysis
├── outputs/                 # Generated reports and analytical outputs
├── python/                  # Python analytics and processing
├── scripts/                 # Utility and automation scripts
├── src/                     # Shared or modular source code, if present
├── tests/                   # Automated tests, if configured
├── index.html               # Root HTML entry, if used
├── Run_Auto_Update.bat      # Windows automation entry point, if present
└── README.md
```

Some directories may contain work in progress, local workflow files, or generated outputs rather than independently deployable services.

---

## 11. Data Workflow

The intended data-to-dashboard process is:

1. **Source collection:** acquire cricket and auction datasets from sources whose usage terms permit the intended use.
2. **Ingestion:** parse source files into a consistent internal representation.
3. **Validation:** check required columns, types, duplicate records, missing values, and identifiers.
4. **Transformation:** normalize player, team, match, season, innings, and delivery information.
5. **Feature generation:** calculate situation flags, player-level aggregates, and other analytical fields required by the models.
6. **Statistical analysis:** calculate scenario-level performance estimates, uncertainty indicators, and valuation inputs.
7. **Output generation:** save the datasets consumed by the dashboard or reporting layer.
8. **Frontend presentation:** display rankings, valuation charts, player cards, and squad analysis.
9. **Review:** compare outputs with source records and document data/model versions.

Keep raw data separate from transformed data. Record the source and processing version so that an analysis can be reproduced.

---

## 12. Installation and Local Setup

### Prerequisites

Install:

- Git.
- Node.js and npm compatible with the frontend dependency tree.
- Python 3 compatible with the analytics dependencies.
- A code editor such as Visual Studio Code.
- Sufficient storage for the cricket datasets and generated outputs.

Verify:

```bash
git --version
node --version
npm --version
python --version
```

On some systems, use `python3` instead of `python`.

### Clone the repository

```bash
git clone https://github.com/sarthaksahu14122004/FSave.git
cd FSave
```

For an existing checkout:

```bash
git pull origin main
```

Before installing Python dependencies, inspect the repository for the relevant `requirements.txt`, `pyproject.toml`, or environment file. The dependency file must belong to the component being run.

---

## 13. Running the Frontend

The frontend checkout examined during deployment planning uses Vite with React and TypeScript.

```bash
cd frontend
npm install
```

List the available scripts:

```bash
npm run
```

Start the development server using the script defined in `package.json`. For a standard Vite setup, it is commonly:

```bash
npm run dev
```

Vite prints the local development URL in the terminal.

### Production build

```bash
npm run build
```

The standard Vite output directory is `dist/`, unless `vite.config.*` overrides it.

### Preview the production build

If the preview script exists in `package.json`:

```bash
npm run preview
```

Use the package manifest as the source of truth for available scripts.

---

## 14. Python Analytics and Data Pipeline

Create a virtual environment from the repository root:

**Windows PowerShell**

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

**macOS / Linux**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

Install dependencies using the manifest present for the relevant component. If a `requirements.txt` exists:

```bash
pip install -r requirements.txt
```

For scripts that support command-line help, inspect the real script path:

```bash
python path/to/actual_script.py --help
```

The path above is illustrative. Do not assume a specific pipeline entry point or API command without checking the current source files.

For Jupyter-based research, install and launch Jupyter if it is part of the notebook environment:

```bash
pip install jupyter
jupyter notebook
```

---

## 15. Environment Variables and API Security

Only define environment variables that the current source code reads.

Example placeholders:

```dotenv
# Example server-side provider credentials.
# Use the exact names expected by your backend implementation.
GEMINI_API_KEY=replace_with_your_key
ANTHROPIC_API_KEY=replace_with_your_key

# Example public service URL.
API_BASE_URL=http://localhost:8000
```

### Important: Vite variables are public

Variables prefixed with `VITE_` are embedded into the client-side application at build time. They must not contain private credentials.

- A public API base URL may be appropriate for a Vite variable.
- A Gemini or Anthropic secret key must not be placed in a `VITE_*` variable.
- Keep provider keys in a server-side service or secure backend environment.
- Never commit `.env` files or credentials.
- Rotate credentials if they are accidentally pushed to GitHub.

---

## 16. Deployment on Render

### 16.1 Frontend Static Site

For the Vite frontend, create a Render **Static Site** connected to the GitHub repository.

| Setting | Value |
|---|---|
| Service type | Static Site |
| Repository | `sarthaksahu14122004/FSave` |
| Branch | `main` |
| Root Directory | `frontend` |
| Build Command | `npm install && npm run build` |
| Publish Directory | `dist` |

If a valid, committed `package-lock.json` exists and matches `package.json`, the build command can use:

```bash
npm ci && npm run build
```

### 16.2 Single-page application rewrite

If the frontend uses client-side routing, add a rewrite rule in Render:

| Source | Destination | Action |
|---|---|---|
| `/*` | `/index.html` | Rewrite |

### 16.3 Live site

The supplied screenshot shows the application at:

https://fsave.onrender.com

A successful static deployment does not by itself prove that every Python pipeline, database, scheduled update, or AI service is deployed. Verify those components independently.

### 16.4 Python services and scheduled updates

Deploy a Python API or worker only after verifying:

- A real application entry point exists.
- The relevant dependencies are present.
- The service binds to the host-provided port.
- Data files and database paths are configured for production.
- CORS and frontend API configuration are correct.
- The process works on Linux.

A Windows batch file such as `Run_Auto_Update.bat` will not run directly on Render's Linux runtime. Replace Windows-specific paths and commands with Linux-compatible scripts and configure a scheduled job if automatic updates are required.

### 16.5 Persistent data

Do not rely on a service's ordinary filesystem for durable database or generated data. Use an appropriate persistent disk or managed storage and configure the application to read/write from that location.

---

## 17. Testing and Validation

### Frontend

- Install dependencies from a clean checkout.
- Run the production build.
- Check browser console errors.
- Verify that charts, tables, filters, and player searches load.
- Test the Situation Matrix scenario selector and player filters.
- Test the auction valuation plot and player dossier interaction.
- Test adding, removing, and reordering players in the Squad Builder.
- Verify that squad rules and warning messages update as expected.
- Test responsive behavior and direct route refreshes.

### Analytics

- Validate input schemas and record counts.
- Check duplicate and missing records.
- Recalculate a sample of scenario outcomes independently.
- Confirm that the displayed attempt count matches the underlying observations.
- Validate shrinkage and confidence-interval calculations against the documented implementation.
- Check valuation outputs against known test cases.
- Verify that squad constraints use the correct competition rules.

### AI assistant

If enabled:

- Confirm that provider credentials remain server-side.
- Test missing, invalid, and oversized prompts.
- Handle timeouts and rate limits.
- Distinguish generated narrative from calculated statistics.
- Avoid presenting unsupported claims as data-backed findings.

---

## 18. Data Quality, Limitations, and Responsible Interpretation

FSAVE's output depends on the accuracy, coverage, and consistency of its source data and the assumptions in its analytical models.

Important considerations:

- A high raw percentage from a small number of attempts should not be treated as conclusive.
- Shrinkage depends on the prior and the selected shrinkage strength.
- Confidence intervals describe uncertainty under statistical assumptions; they do not remove selection bias or data-quality problems.
- Regional comparisons may be affected by differences in opposition, venues, player roles, and sample composition.
- Auction prices reflect market demand, team budgets, role scarcity, and bidding competition in addition to player performance.
- VARP and price-efficiency outputs are model-dependent estimates. Their formulas and calibration should be documented.
- Squad viability scores depend on the rules and weights used by the implementation.
- Historical performance does not guarantee future performance.

All model and dashboard figures should be traceable to the dataset version, filters, model version, and generation date.

---

## 19. Troubleshooting

### Frontend installation fails

- Confirm Node.js and npm versions.
- Check whether `package-lock.json` exists.
- Use `npm ci` only when the lockfile is valid and synchronized.
- Review the first meaningful npm error.

### Vite build fails

- Run `npm run build` locally from `frontend/`.
- Resolve TypeScript errors.
- Check import casing and asset paths.
- Confirm that the Node.js version is compatible with installed dependencies.

### Render cannot find the publish directory

- Confirm Root Directory is `frontend`.
- Confirm the build succeeds.
- Verify Vite's `build.outDir`.
- Set Publish Directory to the actual output directory, normally `dist`.

### Dashboard data is missing

- Inspect browser network requests.
- Verify JSON/static data assets are included in the build.
- Check relative paths and case sensitivity.
- Confirm that any required API is reachable.

### Player search or filters do not work

- Check that the relevant player dataset is loaded.
- Inspect browser console errors.
- Confirm that filter values match the data schema.
- Verify that search and filter state updates are wired to the displayed components.

### AI Scout request fails

- Verify provider configuration on the server.
- Check API key validity and provider limits.
- Confirm the frontend calls the intended backend endpoint.
- Do not expose provider secrets in browser code.

### Python pipeline fails on Render

- Remove Windows drive-letter paths and `.bat` assumptions.
- Use Linux-compatible dependencies and commands.
- Configure data paths and persistent storage.
- Confirm all required files are included or downloaded securely.

---

## 20. Future Enhancements

Potential extensions include:

- More pressure scenarios and additional role-specific clutch metrics.
- Expanded multi-league calibration with documented comparability checks.
- Player-level uncertainty and confidence summaries in auction valuation.
- Explainable VARP decomposition showing the contribution of individual factors.
- Auction budget simulation and alternative bid scenarios.
- Automated squad recommendations based on role gaps and remaining purse.
- Historical auction trend and price-inflation analysis.
- More detailed venue and travel-condition analysis.
- Reproducible model reports and versioned datasets.
- Secure server-side Scout AI with retrieval grounded in FSAVE data.
- Scheduled ingestion and monitoring.
- Exportable scouting dossiers and franchise reports.
- Expanded automated tests for statistical and squad-rule correctness.

These are proposed directions, not a claim that all features are currently implemented.

---

## 21. Contributing

Contributions and suggestions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make a focused change.
4. Add or update tests where appropriate.
5. Run the relevant frontend build or Python checks.
6. Update documentation and screenshots if the interface changes.
7. Open a pull request with a summary and testing details.

```bash
git checkout -b feature/your-feature-name
git add .
git commit -m "Describe your change"
git push origin feature/your-feature-name
```

Do not commit API keys, `.env` files, local virtual environments, machine-specific paths, or large datasets unless explicitly required and legally permitted.

---

## 22. License

No open-source license is specified by this README. If the repository does not contain a separate `LICENSE` file, the code remains subject to the copyright owner's default rights. Do not assume that the project can be reused or redistributed under an open-source license until a license is added.

---

## 23. Disclaimer

FSAVE is a cricket analytics and decision-support project. Statistical outputs, player rankings, valuation estimates, and squad viability indicators depend on data quality, model assumptions, sample sizes, and configured rules. They are not guarantees of future player performance or auction outcomes.

The platform is intended to support scouting and strategic discussion. Final selection, bidding, and squad decisions should include domain expertise, current player availability, fitness information, tournament regulations, and other relevant considerations.

---

## Screenshots and Documentation Assets

All screenshots referenced in this README are stored in [`docs/screenshots/`](docs/screenshots/). Keep this folder in the GitHub repository so that the embedded images render correctly on the repository page.

## Project Links

- **GitHub repository:** https://github.com/sarthaksahu14122004/FSave
- **Live application:** https://fsave.onrender.com
