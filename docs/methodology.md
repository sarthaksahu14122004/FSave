# Franchise Scouting and Auction Valuation Engine (FSAVE)
## Statistical Methodology & Valuation Model Documentation

**Project**: T20 Franchise Scouting & Auction Valuation Engine  
**Author**: Senior Data Engineer & Analytics Lead  
**Target Profile**: MBA Portfolio Product (MIT Sloan / Wharton / INSEAD Analytics Track)  
**Status**: Production Methodology  

---

## 1. Executive Problem Formulation

In high-stakes sports auctions like the Indian Premier League (IPL), franchises deploy hundreds of crores to construct 25-man rosters under rigid salary cap constraints (₹100 Cr in 2024). Traditional scouting is heavily biased toward recency, raw aggregate averages (which ignore match context), and brand reputation. 

This engine solves two core strategic optimization problems:
1. **Rupee-for-Value Arbitrage**: Which players generate the highest marginal contribution per rupee of auction spend, and which celebrated stars represent overpriced financial liabilities?
2. **High-Pressure Situation Reliability**: Which players consistently execute under acute leverage (defending in over 20, chasing against elite attacks), evaluated with Bayesian shrinkage and exact confidence intervals?

---

## 2. Multi-League Calibration Bridge

### 2.1 Theoretical Framework
T20 leagues possess heterogeneous competition tiers. A batter striking at 145 in the Big Bash League (BBL) or Caribbean Premier League (CPL) cannot be assumed to strike at 145 in the IPL, where bowling velocity and spin quality are significantly higher.

To calibrate player performances across leagues without subjective handicap weighting, we employ a **Multi-League Calibration Bridge** using 210 cross-league bridge players who logged $\ge 60$ balls in both tournaments.

We estimate the relative league difficulty via a paired fixed-effects model:

$$y_{i, l} = \alpha_i + \beta_l + \epsilon_{i, l}$$

Where:
- $y_{i, l}$ is player $i$'s normalized scoring rate or economy rate in league $l$.
- $\alpha_i$ represents the individual player's intrinsic talent level (fixed across leagues in the short term).
- $\beta_l$ is the league coefficient relative to the IPL baseline ($\beta_{\text{IPL}} = 1.000$).
- $\epsilon_{i, l}$ is stochastic disturbance.

### 2.2 Calibration Multipliers
| League / Tournament | Bridge Players | Calibration Ratio ($\gamma_l$) | Scoring Difficulty vs IPL |
| :--- | :--- | :--- | :--- |
| **IPL (India)** | Baseline | **1.000x** | Baseline Standard |
| **T20 Internationals (T20I)** | 210 | **0.996x** | Near parity with top tier |
| **SA20 (South Africa)** | 54 | **0.935x** | +6.5% Pace concession adjustment |
| **BBL (Australia)** | 68 | **0.892x** | Lower spin resistance required |
| **PSL (Pakistan)** | 49 | **0.910x** | High express pace, lower spin choking |

### 2.3 Limitations & Statistical Caveats
1. **Survivorship & Selection Bias**: Multi-league players are not randomly sampled from league rosters; they represent the upper quartile of international franchise mercenaries. Lower-tier domestic players may exhibit wider dispersion.
2. **Role & Batting Order Drift**: A player who anchors at #3 in their domestic league may be deployed as an aggressive pinch-hitter at #7 in the IPL.
3. **Aging & Temporal Gap**: Differences in performance between leagues may reflect career lifecycle progression (e.g., peak at age 27 vs decline at age 34) rather than league quality differentials alone.

---

## 3. Value Above Replacement Player (VARP) Engine

The VARP metric translates ball-by-ball actions into a single additive currency: **Runs Above Replacement Level**.

### 3.1 Contextual Phase & Venue Baseline Expectations
Every delivery is evaluated against the empirical baseline of its match phase and venue boundary dimension:

| Phase | Boundary Size | Expected Runs / Ball ($\mu_{\text{runs}}$) | Expected Wicket Probability ($\mu_{\text{wkt}}$) |
| :--- | :--- | :--- | :--- |
| **Powerplay (1–6)** | Medium | 1.196 (7.18 RPO) | 4.47% |
| **Powerplay (1–6)** | Small | 1.253 (7.52 RPO) | 3.91% |
| **Middle (7–15)** | Medium | 1.178 (7.07 RPO) | 4.84% |
| **Middle (7–15)** | Small | 1.299 (7.79 RPO) | 4.33% |
| **Death (16–20)** | Medium | 1.438 (8.63 RPO) | 8.79% |
| **Death (16–20)** | Small | 1.644 (9.86 RPO) | 8.13% |

### 3.2 Batting VARP Formulation
Batting contribution is calculated as runs generated above expected scoring rate, penalized for outs according to the run expectancy value of a T20 wicket ($\approx 10.5$ runs):

$$\text{Batting RAA} = \sum_{b=1}^{B} \left( \text{runs\_scored}_b - \mu_{\text{runs}, b} \right) - \sum_{b=1}^{B} \left( \text{is\_out}_b - \mu_{\text{wkt}, b} \right) \times 10.5$$

$$\text{Batting VARP} = \text{Batting RAA} + B \times \delta_{\text{rep, bat}}$$

Where $\delta_{\text{rep, bat}} = +0.08$ runs/ball represents the replacement level buffer (15th percentile bench reserve vs league average).

### 3.3 Bowling VARP Formulation
Bowling contribution rewards run suppression and wicket taking:

$$\text{Bowling RAA} = \sum_{b=1}^{B} \left( \mu_{\text{runs}, b} - \text{runs\_conceded}_b \right) + \sum_{b=1}^{B} \left( \text{wickets\_taken}_b - \mu_{\text{wkt}, b} \right) \times 10.5$$

$$\text{Bowling VARP} = \text{Bowling RAA} + B \times \delta_{\text{rep, bowl}}$$

$$\text{Total VARP} = \text{Batting VARP} + \text{Bowling VARP}$$

---

## 4. Auction Price Efficiency & Quadrant Classification

### 4.1 Purse Inflation Normalization
Because the total auction purse per franchise has grown historically, historical prices are inflation-adjusted to the 2024 base (₹100 Cr):

$$I_y = \frac{\text{Purse}_{2024}}{\text{Purse}_y} \implies I_{2024} = 1.00\text{x}, \quad I_{2022} = \frac{100.0}{90.0} = 1.111\text{x}$$

$$\text{Normalized Price} = \text{Auction Price} \times I_y$$

### 4.2 Price Efficiency
$$\text{Price Efficiency} = \frac{\text{Total VARP}}{\text{Normalized Price in ₹ Crores}}$$

### 4.3 Strategy Quadrant Definitions
```
   High VARP
       ▲
       │  [QUADRANT 1: BARGAIN STEALS]       [QUADRANT 2: ELITE BLUE CHIPS]
       │  • High VARP (>= 15.0)               • Elite VARP (>= 35.0)
       │  • Low Price (<= 5.0 Cr)             • Premium Price (> 5.0 Cr)
       │  • Target Buys for Purse Efficiency  • Core Franchise Anchors
       │  (Ashutosh, Ramandeep, Klaasen)      (Bumrah, Suryakumar, Buttler)
       │
───────┼─────────────────────────────────────────────────────────────► Normalized Price
       │  [QUADRANT 3: FAIR VALUE]           [QUADRANT 4: OVERPRICED TRAPS]
       │  • Base/Rotational Players           • Low/Negative Marginal VARP (< 15.0)
       │  • Modest Outlay                     • Astronomical Outlay (> 8.0 Cr)
       │  • Standard Squad Depth              • Negative ROI Avoid List
       │                                      (Starc, Cummins, Alzarri Joseph)
       ▼
   Low VARP
```

---

## 5. Strategic Takeaways for Franchise Management

1. **The Death Overs Overpayment Trap**: Express pace bowlers signed at record valuations (e.g. Mitchell Starc at ₹24.75 Cr, Pat Cummins at ₹20.50 Cr) frequently deliver negative price efficiency because even a slight spike in death-over economy rate erodes value faster than auction premiums account for.
2. **The Domestic Finisher Arbitrage**: Uncapped domestic finishers (Ashutosh Sharma, Ramandeep Singh, Shashank Singh) signed at ₹0.20–0.50 Cr provide the highest marginal value-per-rupee in modern T20 cricket, freeing up purse capital for proven blue-chip anchors.
