import React from 'react';
import { 
  Database, 
  ShieldCheck, 
  TrendingUp, 
  Award, 
  Zap, 
  ExternalLink,
  Flame,
  Scale
} from 'lucide-react';

interface HeroStripProps {
  onNavigate: (tab: 'home' | 'situations' | 'auction' | 'squad' | 'tableau') => void;
}

export const HeroStrip: React.FC<HeroStripProps> = ({ onNavigate }) => {
  const stats = [
    {
      label: 'Deliveries Ingested',
      val: '1,115,689',
      sub: '2008–2026 Matches',
      icon: Database,
      color: 'from-sky-500/20 to-blue-500/15 text-blue-700 dark:text-cyan-400',
      cardTint: 'bg-gradient-to-br from-sky-50/90 to-white dark:from-card/60 dark:to-card/40 border-sky-200/80 dark:border-border/60 hover:border-sky-400'
    },
    {
      label: 'Unique Players Evaluated',
      val: '5,226',
      sub: '99.94% Cricsheet Match',
      icon: ShieldCheck,
      color: 'from-emerald-500/20 to-teal-500/15 text-emerald-700 dark:text-emerald-400',
      cardTint: 'bg-gradient-to-br from-emerald-50/90 to-white dark:from-card/60 dark:to-card/40 border-emerald-200/80 dark:border-border/60 hover:border-emerald-400'
    },
    {
      label: 'Clutch Pressure Scenarios',
      val: '12 Scenarios',
      sub: 'Bayesian Shrinkage (k=10)',
      icon: Flame,
      color: 'from-amber-500/25 to-orange-500/15 text-amber-700 dark:text-amber-400',
      cardTint: 'bg-gradient-to-br from-amber-50/90 to-white dark:from-card/60 dark:to-card/40 border-amber-200/80 dark:border-border/60 hover:border-amber-400'
    },
    {
      label: 'Auction Capital Modelled',
      val: '₹1,250+ Cr',
      sub: '2026 Abu Dhabi Auction + Trades',
      icon: TrendingUp,
      color: 'from-violet-500/20 to-indigo-500/15 text-violet-700 dark:text-indigo-400',
      cardTint: 'bg-gradient-to-br from-violet-50/90 to-white dark:from-card/60 dark:to-card/40 border-violet-200/80 dark:border-border/60 hover:border-violet-400'
    }
  ];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-blue-200/80 dark:border-border/80 bg-gradient-to-br from-blue-50/90 via-white to-violet-50/85 dark:from-card dark:via-card/90 dark:to-card/60 p-6 md:p-8 shadow-lg shadow-blue-900/5 dark:shadow-xl">
      {/* Background Decorative Glow */}
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-400/15 dark:bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-violet-400/15 dark:bg-accent/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-6 border-b border-blue-200/60 dark:border-border/50">
        <div className="max-w-2xl space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-600/10 text-blue-700 dark:bg-primary/15 dark:text-primary border border-blue-600/25 dark:border-primary/25">
              <Zap className="w-3.5 h-3.5" />
              Elite MBA Sports Analytics & Valuation Framework
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-emerald-600/10 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 border border-emerald-600/25 dark:border-emerald-500/20 font-semibold">
              ● Latest 2026 Abu Dhabi Auction, Retentions & Trades (₹125 Cr Cap)
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight font-sans bg-gradient-to-r from-slate-900 via-blue-800 to-violet-700 dark:from-white dark:via-slate-100 dark:to-cyan-300 bg-clip-text text-transparent">
            Franchise Scouting & Auction Valuation Engine
          </h1>
          
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            Eliminating franchise recency bias through empirical <strong className="text-foreground">VARP</strong>, 
            multi-league calibration bridges, and <strong className="text-foreground">Bayesian shrinkage</strong> clutch modeling 
            under 12 high-leverage match states.
          </p>

          {/* Quick links pill row */}
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
            <button 
              onClick={() => onNavigate('situations')} 
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 text-white font-semibold hover:opacity-95 transition-all shadow-md shadow-blue-600/20"
            >
              <Flame className="w-3.5 h-3.5" />
              View Clutch Matrix &rarr;
            </button>
            <button 
              onClick={() => onNavigate('auction')} 
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-muted hover:bg-emerald-100 dark:hover:bg-muted/80 text-emerald-800 dark:text-foreground font-semibold border border-emerald-200 dark:border-border/80 transition-all"
            >
              <Scale className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              Explore Auction Arbitrage
            </button>
            <button 
              onClick={() => onNavigate('squad')} 
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-violet-50 dark:bg-muted hover:bg-violet-100 dark:hover:bg-muted/80 text-violet-800 dark:text-foreground font-semibold border border-violet-200 dark:border-border/80 transition-all"
            >
              Build ₹125 Cr Squad &rarr;
            </button>
          </div>
        </div>

        {/* Right Badge / Rigor Callout */}
        <div className="w-full lg:w-72 p-4 rounded-xl bg-white/85 dark:bg-muted/40 border border-blue-200/80 dark:border-border/70 backdrop-blur-sm shadow-sm space-y-2 text-xs">
          <div className="font-semibold text-foreground flex items-center justify-between">
            <span>Statistical Rigor Engine</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-600/10 text-blue-700 dark:text-primary font-bold">100% EMPIRICAL</span>
          </div>
          <p className="text-muted-foreground text-[11px] leading-normal">
            Every pressure scenario calculation enforces Wilson 95% Confidence Intervals, travel gap penalties, 
            and minimum sample sizes to prevent small-sample distortions.
          </p>
          <div className="pt-1 flex items-center justify-between text-[10px] font-mono text-muted-foreground">
            <span>Shrinkage: k = 10.0</span>
            <span>CI: 95% 2-sided</span>
          </div>
        </div>
      </div>

      {/* 4 Stat Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 pt-6">
        {stats.map((s, idx) => {
          const Icon = s.icon;
          return (
            <div 
              key={idx}
              className={`p-4 rounded-xl border transition-all group flex flex-col justify-between shadow-sm ${s.cardTint}`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-medium text-muted-foreground font-mono">
                  {s.label}
                </span>
                <div className={`p-1.5 rounded-lg bg-gradient-to-br ${s.color}`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-black font-sans text-foreground tracking-tight group-hover:text-primary transition-colors">
                  {s.val}
                </div>
                <div className="text-[10px] text-muted-foreground font-mono mt-0.5">
                  {s.sub}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
