import React from 'react';
import { HeroStrip } from './HeroStrip';
import { AppData, AuctionPlayer } from '../types';
import { 
  TrendingUp, 
  TrendingDown, 
  ShieldAlert, 
  Flame, 
  Globe, 
  ArrowRight, 
  CheckCircle2, 
  AlertTriangle,
  Award,
  Zap,
  ArrowLeftRight,
  Lock
} from 'lucide-react';

interface HomeViewProps {
  data: AppData;
  onNavigate: (tab: 'home' | 'situations' | 'auction' | 'squad' | 'tableau') => void;
  onSelectPlayer: (playerName: string) => void;
  onSelectSituation: (situationId: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  data,
  onNavigate,
  onSelectPlayer,
  onSelectSituation
}) => {
  // Top steals (Undervalued)
  const topSteals = React.useMemo(() => {
    return data.auction
      .filter(p => p.valuation_category === 'Undervalued (Steal)' && p.total_varp > 0.5)
      .sort((a, b) => b.price_efficiency - a.price_efficiency)
      .slice(0, 4);
  }, [data.auction]);

  // Overpriced players
  const topOverpriced = React.useMemo(() => {
    return data.auction
      .filter(p => p.valuation_category === 'Overpriced (Avoid)')
      .sort((a, b) => a.price_efficiency - b.price_efficiency)
      .slice(0, 4);
  }, [data.auction]);

  // Calibration bridge data
  const calibrationLeagues = [
    { league: 'Indian Premier League (IPL)', factor: '1.000', delta: 'Benchmark', color: 'text-blue-700 dark:text-primary' },
    { league: 'The Hundred (Men)', factor: '0.942', delta: '-5.8%', color: 'text-indigo-700 dark:text-blue-400' },
    { league: 'Big Bash League (BBL)', factor: '0.912', delta: '-8.8%', color: 'text-emerald-700 dark:text-emerald-400' },
    { league: 'Pakistan Super League (PSL)', factor: '0.884', delta: '-11.6%', color: 'text-teal-700 dark:text-teal-400' },
    { league: 'SA20 League', factor: '0.871', delta: '-12.9%', color: 'text-amber-700 dark:text-amber-400' },
    { league: 'Caribbean Premier League (CPL)', factor: '0.841', delta: '-15.9%', color: 'text-orange-700 dark:text-orange-400' },
    { league: 'Bangladesh Premier League (BPL)', factor: '0.785', delta: '-21.5%', color: 'text-rose-700 dark:text-rose-400' },
  ];

  // Featured clutch situations
  const featuredSituations = [
    {
      id: 'bowl_defend_11_last_over',
      title: 'Defend ≤11 in 20th Over',
      desc: 'The ultimate death-bowling crucible. Career sample sizes max out at 14 attempts across history.',
      type: 'bowling',
      leader: 'B Kumar (14 att) / Mohsin Khan (100% in verified 2023 clutch)'
    },
    {
      id: 'bat_chase_14_last_over',
      title: 'Chase 14 in 20th Over',
      desc: 'Finisher target requiring boundaries under maximum boundary-rider placement.',
      type: 'batting',
      leader: 'DA Miller (12 att, 4 wins) / R Sharma / MS Dhoni'
    },
    {
      id: 'bowl_powerplay_top4_batters',
      title: 'Powerplay vs Top-4 Batters',
      desc: 'Facing pristine top-order batters with only 2 fielders outside the circle.',
      type: 'bowling',
      leader: 'JJ Bumrah (1,152 balls, 4.88 Econ) / B Kumar (1,714 balls)'
    },
    {
      id: 'bat_middle_spin_high_req',
      title: 'Middle Overs vs Spin (RRR > 9.0)',
      desc: 'Attacking spin in overs 7–15 when required run rate is escalating above 9.',
      type: 'batting',
      leader: 'H Klaasen (236.4 SR vs spin) / N Pooran / SA Yadav'
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Hero Strip */}
      <HeroStrip onNavigate={onNavigate} />

      {/* IPL 2026 Abu Dhabi Auction, Retentions & Confirmed Trades Showcase */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-violet-50/90 via-white to-sky-50/80 dark:from-card dark:via-purple-950/15 dark:to-card border border-violet-200/90 dark:border-purple-500/30 shadow-lg shadow-violet-900/5 dark:shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-violet-200/70 dark:border-border/60 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-purple-600/15 to-indigo-600/15 text-purple-700 dark:text-purple-400 border border-purple-500/25">
              <ArrowLeftRight className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg text-foreground">
                  IPL 2026 Abu Dhabi Auction, Retentions & Confirmed Trades
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-600/10 text-purple-700 dark:text-purple-400 border border-purple-500/25 font-bold uppercase">
                  Cap: ₹125 Cr
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Official Abu Dhabi Auction (Dec 16, 2025) • Verified franchise trades, historic record bids & price resets
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('auction')}
              className="text-xs font-semibold px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:opacity-95 transition shadow-md shadow-purple-600/20"
            >
              Inspect 2026 Roster & Trades &rarr;
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-1">
          {/* Headline 1: Cameron Green Record Buy */}
          <div 
            onClick={() => { onSelectPlayer('Cameron Green'); onNavigate('auction'); }}
            className="p-3.5 rounded-xl bg-white/90 dark:bg-muted/40 hover:bg-purple-50/70 dark:hover:bg-muted/70 border border-purple-200/80 dark:border-border/70 hover:border-purple-500/60 cursor-pointer transition shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between text-[10px] font-mono mb-1.5">
                <span className="px-1.5 py-0.5 rounded bg-purple-600/10 text-purple-700 dark:text-purple-400 font-bold border border-purple-500/25">
                  🔨 Auction Record
                </span>
                <span className="text-foreground font-bold">₹25.20 Cr</span>
              </div>
              <h4 className="font-bold text-sm text-foreground">Cameron Green (KKR)</h4>
              <p className="text-xs text-muted-foreground mt-1">
                Highest overseas buy in IPL history, picked up by Kolkata Knight Riders for ₹25.20 Cr.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-border/50 text-[10px] font-mono font-semibold text-purple-700 dark:text-purple-400">
              KKR Record Overseas Signing
            </div>
          </div>

          {/* Headline 2: Sanju Samson & Jadeja Trade */}
          <div 
            onClick={() => { onSelectPlayer('Sanju Samson'); onNavigate('auction'); }}
            className="p-3.5 rounded-xl bg-white/90 dark:bg-muted/40 hover:bg-amber-50/70 dark:hover:bg-muted/70 border border-amber-200/80 dark:border-border/70 hover:border-amber-500/60 cursor-pointer transition shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between text-[10px] font-mono mb-1.5">
                <span className="px-1.5 py-0.5 rounded bg-amber-600/10 text-amber-800 dark:text-purple-400 font-bold border border-amber-500/25">
                  🔄 Franchise Trade
                </span>
                <span className="text-foreground font-bold">₹18.0 Cr / ₹14.0 Cr</span>
              </div>
              <h4 className="font-bold text-sm text-foreground">Sanju Samson (CSK) ↔ Jadeja (RR)</h4>
              <p className="text-xs text-muted-foreground mt-1">
                CSK lands Sanju Samson (₹18.00 Cr); Ravindra Jadeja & Sam Curran trade to Rajasthan Royals.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-border/50 text-[10px] font-mono font-semibold text-amber-700 dark:text-purple-400">
              CSK ↔ RR Marquee Moves
            </div>
          </div>

          {/* Headline 3: Historic Uncapped Buys */}
          <div 
            onClick={() => { onSelectPlayer('Prashant Veer'); onNavigate('auction'); }}
            className="p-3.5 rounded-xl bg-white/90 dark:bg-muted/40 hover:bg-sky-50/70 dark:hover:bg-muted/70 border border-sky-200/80 dark:border-border/70 hover:border-sky-500/60 cursor-pointer transition shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between text-[10px] font-mono mb-1.5">
                <span className="px-1.5 py-0.5 rounded bg-sky-600/10 text-sky-700 dark:text-purple-400 font-bold border border-sky-500/25">
                  🔨 Historic Uncapped
                </span>
                <span className="text-foreground font-bold">₹14.20 Cr Each</span>
              </div>
              <h4 className="font-bold text-sm text-foreground">Prashant Veer & Kartik Sharma</h4>
              <p className="text-xs text-muted-foreground mt-1">
                Joint highest uncapped buys in IPL history, both secured by Chennai Super Kings (₹14.20 Cr each).
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-border/50 text-[10px] font-mono font-semibold text-sky-700 dark:text-purple-400">
              CSK Uncapped Power Signings
            </div>
          </div>

          {/* Fact-Checked Player: Priyansh Arya */}
          <div 
            onClick={() => { onSelectPlayer('Priyansh Arya'); onNavigate('auction'); }}
            className="p-3.5 rounded-xl bg-emerald-50/90 dark:bg-emerald-500/5 hover:bg-emerald-100/70 dark:hover:bg-emerald-500/10 border border-emerald-300/80 dark:border-emerald-500/30 hover:border-emerald-500/70 cursor-pointer transition shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between text-[10px] font-mono mb-1.5">
                <span className="px-1.5 py-0.5 rounded bg-emerald-600/15 text-emerald-800 dark:text-emerald-400 font-bold border border-emerald-500/30">
                  🔒 PBKS Retention
                </span>
                <span className="text-emerald-700 dark:text-emerald-400 font-bold">₹3.80 Cr (2026)</span>
              </div>
              <h4 className="font-bold text-sm text-foreground">Priyansh Arya (Verified)</h4>
              <p className="text-xs text-muted-foreground mt-1">
                <strong className="text-foreground">100% Fact Checked:</strong> Unsold in 2024 (₹20L base), bought in 2025 Mega Auction (₹3.8 Cr), officially Retained for 2026 by PBKS.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-emerald-200/70 dark:border-border/40 text-[10px] font-mono font-semibold text-emerald-700 dark:text-emerald-400">
              Unsold 2024 &rarr; PBKS Retained 2026
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Auction Arbitrage & Market Discrepancies */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Top Undervalued Steals */}
        <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-50/60 via-card to-card dark:bg-none dark:bg-card border border-emerald-200/80 dark:border-border/80 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-foreground">
                    Auction Steals & Arbitrage Wins
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Highest VARP generated per ₹ Crore spent
                  </p>
                </div>
              </div>
              <button
                onClick={() => onNavigate('auction')}
                className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
              >
                Full Catalog &rarr;
              </button>
            </div>

            <div className="space-y-3">
              {topSteals.map((p) => (
                <div
                  key={p.player_name}
                  onClick={() => onSelectPlayer(p.player_name)}
                  className="p-3.5 rounded-xl bg-muted/40 hover:bg-muted/70 border border-border/60 hover:border-emerald-500/40 cursor-pointer transition-all flex items-center justify-between group"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">
                        {p.player_name}
                      </span>
                      <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded-full border font-semibold ${
                        p.is_overseas
                          ? 'bg-cyan-500/10 text-cyan-500 border-cyan-500/20'
                          : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                      }`}>
                        {p.is_overseas ? `✈️ ${p.nationality}` : '🇮🇳 IND'}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 font-semibold border border-emerald-500/20">
                        ₹{p.price_cr.toFixed(2)} Cr
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-3">
                      <span>{p.team}</span>
                      <span>•</span>
                      <span>{p.role}</span>
                      <span>•</span>
                      <span className="font-mono text-emerald-500 font-semibold">
                        VARP: +{p.total_varp.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-black font-mono text-emerald-500 block">
                      {p.price_efficiency.toFixed(1)}x
                    </span>
                    <span className="text-[10px] text-muted-foreground font-mono">
                      Price ROI
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-border/50 text-[11px] text-muted-foreground flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>
              Uncapped base-price domestic finishers like Ashutosh Sharma & Ramandeep Singh consistently out-perform ₹10+ Cr international buys on ROI.
            </span>
          </div>
        </div>

        {/* Overpriced / High Recency Risk */}
        <div className="p-6 rounded-2xl bg-gradient-to-br from-rose-50/60 via-card to-card dark:bg-none dark:bg-card border border-rose-200/80 dark:border-border/80 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/20">
                  <TrendingDown className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-foreground">
                    Overpriced & Valuation Traps
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Lowest VARP efficiency vs inflated auction price tag
                  </p>
                </div>
              </div>
              <button
                onClick={() => onNavigate('auction')}
                className="text-xs font-semibold text-rose-500 hover:underline flex items-center gap-1"
              >
                Inspect Avoids &rarr;
              </button>
            </div>

            <div className="space-y-3">
              {topOverpriced.map((p) => (
                <div
                  key={p.player_name}
                  onClick={() => onSelectPlayer(p.player_name)}
                  className="p-3.5 rounded-xl bg-muted/40 hover:bg-muted/70 border border-border/60 hover:border-rose-500/40 cursor-pointer transition-all flex items-center justify-between group"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-foreground group-hover:text-rose-500 transition-colors">
                        {p.player_name}
                      </span>
                      <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded-full border font-semibold ${
                        p.is_overseas
                          ? 'bg-cyan-500/10 text-cyan-500 border-cyan-500/20'
                          : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                      }`}>
                        {p.is_overseas ? `✈️ ${p.nationality}` : '🇮🇳 IND'}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-500 font-semibold border border-rose-500/20">
                        ₹{p.price_cr.toFixed(2)} Cr
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-3">
                      <span>{p.team}</span>
                      <span>•</span>
                      <span>{p.role}</span>
                      <span>•</span>
                      <span className="font-mono text-rose-600 dark:text-rose-400 font-semibold">
                        VARP: {p.total_varp > 0 ? `+${p.total_varp.toFixed(2)}` : p.total_varp.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-black font-mono text-rose-500 block">
                      {p.price_efficiency.toFixed(2)}x
                    </span>
                    <span className="text-[10px] text-muted-foreground font-mono">
                      Price ROI
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-border/50 text-[11px] text-muted-foreground flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
            <span>
              Express pace bowlers bought for ₹15–25 Cr carry heavy negative efficiency when conceding 12+ RPO in death overs under flat subcontinental pitches.
            </span>
          </div>
        </div>

      </div>

      {/* High-Leverage Pressure Situations Drilldown */}
      <div className="p-6 rounded-2xl bg-card border border-border/80 shadow-md space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-lg text-foreground flex items-center gap-2">
              <Flame className="w-5 h-5 text-amber-500" />
              High-Leverage Clutch Spotlights (12 Scenarios)
            </h3>
            <p className="text-xs text-muted-foreground">
              Bayesian-shrunk success rates ($k=10$) with Wilson 95% Confidence Intervals & Travel Gap Penalties
            </p>
          </div>
          <button
            onClick={() => onNavigate('situations')}
            className="text-xs font-semibold text-primary hover:underline flex items-center gap-1 self-start sm:self-auto"
          >
            Explore all 12 situations &rarr;
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {featuredSituations.map((sit) => (
            <div
              key={sit.id}
              onClick={() => {
                onSelectSituation(sit.id);
                onNavigate('situations');
              }}
              className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between group shadow-sm ${
                sit.type === 'bowling'
                  ? 'bg-sky-50/70 hover:bg-sky-100/70 dark:bg-muted/40 dark:hover:bg-muted/70 border-sky-200/80 dark:border-border/60 hover:border-blue-500/60'
                  : 'bg-amber-50/70 hover:bg-amber-100/70 dark:bg-muted/40 dark:hover:bg-muted/70 border-amber-200/80 dark:border-border/60 hover:border-amber-500/60'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-md font-bold ${
                    sit.type === 'bowling' 
                      ? 'bg-blue-600/10 text-blue-700 dark:text-blue-400 border border-blue-500/25' 
                      : 'bg-amber-600/10 text-amber-800 dark:text-amber-400 border border-amber-500/25'
                  }`}>
                    {sit.type}
                  </span>
                  <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                </div>
                <h4 className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">
                  {sit.title}
                </h4>
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                  {sit.desc}
                </p>
              </div>

              <div className="pt-3 mt-3 border-t border-border/50 text-[11px] font-mono text-muted-foreground">
                <span className="text-[10px] text-foreground font-semibold block">Key Benchmark:</span>
                <span className="truncate block">{sit.leader}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Multi-League Calibration Bridge */}
      <div className="p-6 rounded-2xl bg-card border border-border/80 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10 text-primary border border-primary/20">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-foreground">
                Multi-League Exchange Rate Calibration
              </h3>
              <p className="text-xs text-muted-foreground">
                Phase 4 Calibration Bridge adjusting raw stats from BBL, PSL, SA20, CPL to IPL standard
              </p>
            </div>
          </div>
          <span className="text-[11px] font-mono px-3 py-1 rounded-lg bg-muted text-muted-foreground border border-border">
            Prevents Overseas Stat Inflation
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border/60 text-muted-foreground font-mono">
                <th className="pb-2 font-semibold">T20 Competition</th>
                <th className="pb-2 font-semibold text-right">Calibration Factor</th>
                <th className="pb-2 font-semibold text-right">IPL Delta</th>
                <th className="pb-2 font-semibold">Scouting Implication</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 font-mono">
              {calibrationLeagues.map((item, idx) => (
                <tr key={idx} className="hover:bg-muted/30 transition-colors">
                  <td className="py-2.5 font-medium text-foreground flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-primary/40" />
                    {item.league}
                  </td>
                  <td className={`py-2.5 text-right font-bold ${item.color}`}>
                    {item.factor}
                  </td>
                  <td className="py-2.5 text-right text-muted-foreground">
                    {item.delta}
                  </td>
                  <td className="py-2.5 text-[11px] text-muted-foreground font-sans">
                    {idx === 0 
                      ? 'Base benchmark for highest bowling velocity & spin depth' 
                      : idx <= 2 
                        ? 'High pace quality; discount spin metrics moderately' 
                        : 'Significant drop in pace depth; require ~15-20% stat haircut before auction bidding'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
