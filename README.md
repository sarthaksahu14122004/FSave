# Franchise Scouting and Auction Valuation Engine (FSAVE)

An institutional-grade T20 cricket analytics, franchise scouting, and auction valuation platform designed for IPL decision-makers and sports analytics researchers.

## Architecture & Project Structure

```
d:/crick
├── data/
│   ├── raw/                 # Raw ball-by-ball JSON/CSV from Cricsheet, Auction files
│   └── processed/           # DuckDB database, Parquet files, clean normalized tables
├── docs/
│   ├── design_system_and_wireframes.md # Complete UI/UX, tokens & screen wireframes
│   ├── methodology.md       # Statistical models, Bayesian shrinkage, VARP formulations
│   └── ui.md                # Component library documentation
├── notebooks/               # Research, exploratory data analysis, and prototyping
├── outputs/                 # Tableau-ready CSV / Hyper extracts, quality reports
├── src/                     # Core data engineering and analytics pipeline
│   ├── ingestion/           # Cricsheet & auction data parsers
│   ├── features/            # Situation state & condition calculation
│   ├── models/              # Situation success, Bayesian shrinkage, auction valuation
│   └── api/                 # FastAPI read-only DuckDB service & Scout Assistant
└── README.md
```

## Tech Stack
- **Data Engineering**: Python, DuckDB, Pandas, NumPy, SciPy / Statsmodels
- **BI & Reporting**: Tableau Public (clean CSV / Hyper extracts)
- **Frontend / Dashboard**: Next.js 14 (React), TypeScript, Tailwind CSS, Framer Motion, D3.js, shadcn/ui, Radix UI
- **AI Scout Assistant**: Claude API (accessed securely via `ANTHROPIC_API_KEY` on backend)
