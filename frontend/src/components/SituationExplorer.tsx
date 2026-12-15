import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Shield, Flame, AlertTriangle, ArrowUpRight, Search, Filter, Globe } from 'lucide-react';
import { SituationPlayer, SituationBaseline } from '../types';

interface SituationExplorerProps {
  situations: Record<string, SituationPlayer[]>;
  baselines: SituationBaseline[];
  onSelectPlayer: (playerName: string) => void;
}

export const SituationExplorer: React.FC<SituationExplorerProps> = ({
  situations,
  baselines,
  onSelectPlayer,
}) => {
  const [selectedType, setSelectedType] = useState<'bowling' | 'batting'>('bowling');
  const [selectedSitId, setSelectedSitId] = useState<string>('bowl_defend_11_last_over');
  const [regionFilter, setRegionFilter] = useState<'overall' | 'subcontinent' | 'outside'>('overall');
  const [natFilter, setNatFilter] = useState<'all' | 'indian' | 'overseas'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const sitList = [
    { id: 'bowl_defend_11_last_over', title: '1. Defend 11 in last over', type: 'bowling' },
    { id: 'bowl_defend_6_last_3', title: '2. Defend 6 off last 3 balls', type: 'bowling' },
    { id: 'bowl_defend_20_last_2_overs', title: '3. Defend 20 in last 2 overs', type: 'bowling' },
    { id: 'bowl_first_over_powerplay', title: '4. First over of Powerplay', type: 'bowling' },
    { id: 'bowl_death_vs_set_batter', title: '5. Death vs set batter', type: 'bowling' },
    { id: 'bowl_middle_rrr_under_8', title: '6. Middle overs RRR < 8', type: 'bowling' },
    { id: 'bat_chase_14_last_over', title: '1. Chase 14 in last over', type: 'batting' },
    { id: 'bat_need_30_last_3_overs', title: '2. Need 30+ off last 3 overs', type: 'batting' },
    { id: 'bat_walk_in_3_down_inside_8', title: '3. Walk in at 3 down in PP', type: 'batting' },
    { id: 'bat_finisher_last_2_overs', title: '4. Finisher in last 2 overs', type: 'batting' },
    { id: 'bat_tail_wickets_le_2', title: '5. Bat with <= 2 wkts left', type: 'batting' },
    { id: 'bat_death_sr_vs_top4', title: '6. Death SR vs Top 4 Opp', type: 'batting' },
  ];

  const currentSitList = sitList.filter((s) => s.type === selectedType);
  const currentBaseline = baselines.find((b) => b.situation_id === selectedSitId);
  const allSitPlayers = situations[selectedSitId] || [];

  // Filter players by nationality and search query
  const filteredPlayers = useMemo(() => {
    return allSitPlayers.filter((p) => {
      // Nationality filter
      if (natFilter === 'indian' && p.is_overseas) return false;
      if (natFilter === 'overseas' && !p.is_overseas) return false;

      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = p.player.toLowerCase().includes(q);
        const matchesNat = (p.nationality || '').toLowerCase().includes(q);
        if (!matchesName && !matchesNat) return false;
      }
      return true;
    });
  }, [allSitPlayers, natFilter, searchQuery]);

  // Counts for pills
  const indianCount = useMemo(() => allSitPlayers.filter(p => !p.is_overseas).length, [allSitPlayers]);
  const overseasCount = useMemo(() => allSitPlayers.filter(p => p.is_overseas).length, [allSitPlayers]);

  return (
    <div className="space-y-6">
      {/* Screen Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-foreground flex items-center space-x-2">
            <span className={`p-2 rounded-xl border ${
              selectedType === 'bowling'
                ? 'bg-sky-500/15 text-blue-700 dark:text-cyan-400 border-sky-400/30'
                : 'bg-amber-500/15 text-orange-600 dark:text-orange-400 border-amber-400/30'
            }`}>
              {selectedType === 'bowling' ? <Shield className="w-5 h-5" /> : <Flame className="w-5 h-5" />}
            </span>
            <span>Situation Success Explorer</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Bayesian shrunk success rates (k=10), Wilson 95% confidence intervals, and Indian vs Overseas splits
          </p>
        </div>

        {/* Category & Region Selectors */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="p-1 rounded-xl bg-muted/50 border border-border flex text-xs">
            <button
              onClick={() => {
                setSelectedType('bowling');
                setSelectedSitId('bowl_defend_11_last_over');
              }}
              className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                selectedType === 'bowling' ? 'bg-primary text-primary-foreground shadow' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Bowling (6)
            </button>
            <button
              onClick={() => {
                setSelectedType('batting');
                setSelectedSitId('bat_chase_14_last_over');
              }}
              className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                selectedType === 'batting' ? 'bg-primary text-primary-foreground shadow' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Batting (6)
            </button>
          </div>

          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value as any)}
            className="bg-card border border-border text-xs text-foreground rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary/40"
          >
            <option value="overall">All Conditions (Global)</option>
            <option value="subcontinent">Subcontinent Dew</option>
            <option value="outside">Pace / Bounce (Outside)</option>
          </select>
        </div>
      </div>

      {/* Situation Chips Horizontal Scroll */}
      <div className="flex space-x-2 overflow-x-auto pb-2 scroll-smooth no-scrollbar">
        {currentSitList.map((sit) => (
          <button
            key={sit.id}
            onClick={() => setSelectedSitId(sit.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition border ${
              selectedSitId === sit.id
                ? 'bg-primary text-primary-foreground font-semibold border-primary/80 shadow-md shadow-primary/20'
                : 'bg-card text-muted-foreground border-border hover:bg-muted'
            }`}
          >
            {sit.title}
          </button>
        ))}
      </div>

      {/* Benchmark Banner */}
      <div className="p-5 rounded-2xl bg-card border border-border/80 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20 font-bold">
              Clutch Metric Engine
            </span>
            <span className="text-xs text-muted-foreground font-mono">Min sample: N &ge; 10</span>
          </div>
          <h3 className="font-display font-bold text-foreground text-base mt-1">
            {sitList.find((s) => s.id === selectedSitId)?.title}
          </h3>
        </div>

        {currentBaseline && (
          <div className="flex items-center space-x-6 text-xs font-mono">
            <div>
              <span className="text-muted-foreground block text-[10px]">Global Baseline</span>
              <span className="font-bold text-foreground text-sm">{currentBaseline.global_baseline_pct}%</span>
            </div>
            <div>
              <span className="text-muted-foreground block text-[10px]">Subcontinent</span>
              <span className="font-bold text-cyan-500 text-sm">{currentBaseline.sub_baseline_pct}%</span>
            </div>
            <div>
              <span className="text-muted-foreground block text-[10px]">Outside Subcontinent</span>
              <span className="font-bold text-orange-500 text-sm">{currentBaseline.outside_baseline_pct}%</span>
            </div>
          </div>
        )}
      </div>

      {/* Ranked Leaderboard Table & Filter Controls */}
      <div className="p-6 rounded-2xl bg-card border border-border/80 shadow-lg space-y-4">
        
        {/* Controls: Indian vs Overseas Filter + Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-4">
          
          {/* Nationality Switcher */}
          <div className="flex items-center gap-1.5 bg-muted/60 p-1 rounded-xl border border-border text-xs">
            <button
              onClick={() => setNatFilter('all')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                natFilter === 'all'
                  ? 'bg-card text-foreground shadow-sm border border-border'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              All Players ({allSitPlayers.length})
            </button>
            <button
              onClick={() => setNatFilter('indian')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition flex items-center gap-1 ${
                natFilter === 'indian'
                  ? 'bg-card text-emerald-500 shadow-sm border border-border'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <span>🇮🇳 Indian Only</span>
              <span className="text-[10px] font-mono px-1 rounded bg-emerald-500/10">({indianCount})</span>
            </button>
            <button
              onClick={() => setNatFilter('overseas')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition flex items-center gap-1 ${
                natFilter === 'overseas'
                  ? 'bg-card text-cyan-500 shadow-sm border border-border'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <span>✈️ Overseas Only</span>
              <span className="text-[10px] font-mono px-1 rounded bg-cyan-500/10">({overseasCount})</span>
            </button>
          </div>

          {/* Quick Search in situation */}
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              placeholder="Search player in situation..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-60 pl-8 pr-3 py-1.5 rounded-lg text-xs bg-muted/50 border border-border focus:bg-card focus:outline-none focus:ring-2 focus:ring-primary/40 font-sans"
            />
          </div>
        </div>

        {/* Players Count & Explanatory Tip */}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="font-mono uppercase tracking-wider">
            Showing {filteredPlayers.length} Ranked Performers (Bayesian Shrunk k=10)
          </span>
          <span className="hidden sm:inline italic">Click any player row to inspect D3 Wagon Wheel & Match Replays</span>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-card z-10">
              <tr className="text-muted-foreground border-b border-border font-mono pb-2">
                <th className="py-2.5">Rank</th>
                <th className="py-2.5">Player</th>
                <th className="py-2.5">Origin / Flag</th>
                <th className="py-2.5">Attempts (N)</th>
                <th className="py-2.5">Raw %</th>
                <th className="py-2.5">Shrunk % (k=10)</th>
                <th className="py-2.5">Wilson 95% Confidence Interval</th>
                <th className="py-2.5">Travel Gap</th>
                <th className="py-2.5 text-right">Team Win %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 font-mono text-foreground">
              {filteredPlayers.length > 0 ? (
                filteredPlayers.map((p, idx) => {
                  const isSmallSample = p.attempts < 10;
                  return (
                    <motion.tr
                      key={p.player + idx}
                      onClick={() => onSelectPlayer(p.player)}
                      whileHover={{ scale: 1.003 }}
                      className="cursor-pointer transition duration-150 hover:bg-blue-50/70 dark:hover:bg-white/5"
                    >
                      <td className="py-3 font-bold text-muted-foreground">#{idx + 1}</td>
                      <td className="py-3 font-sans font-semibold text-foreground flex items-center space-x-1.5">
                        <span>{p.player}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-primary opacity-70" />
                      </td>
                      <td className="py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          p.is_overseas
                            ? 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/25'
                            : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25'
                        }`}>
                          {p.is_overseas ? `✈️ ${p.nationality}` : `🇮🇳 IND`}
                        </span>
                      </td>
                      <td className="py-3 font-bold text-foreground tabular-nums">{p.attempts}</td>
                      <td className="py-3 text-muted-foreground tabular-nums">{p.raw_pct}%</td>
                      <td className="py-3 font-bold text-primary text-sm tabular-nums">{p.shrunk_pct}%</td>
                      <td className="py-3 text-muted-foreground">
                        {isSmallSample ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/30 flex items-center space-x-1 w-max">
                            <AlertTriangle className="w-3 h-3" />
                            <span>INSUFFICIENT (N &lt; 10)</span>
                          </span>
                        ) : (
                          <span className="font-mono text-foreground">
                            [{p.wilson_ci_lower}% — <strong className="text-primary">{p.shrunk_pct}%</strong> — {p.wilson_ci_upper}%]
                          </span>
                        )}
                      </td>
                      <td className="py-3 font-medium">
                        {p.travel_gap !== null ? (
                          <span className={p.travel_gap > 0 ? 'text-emerald-500' : 'text-muted-foreground'}>
                            {p.travel_gap > 0 ? `+${p.travel_gap}%` : `${p.travel_gap}%`}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">N/A</span>
                        )}
                      </td>
                      <td className="py-3 text-right text-muted-foreground tabular-nums">{p.team_win_pct}%</td>
                    </motion.tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-muted-foreground italic">
                    No players matching the active nationality / search filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
