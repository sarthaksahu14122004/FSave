import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  DollarSign, 
  Filter, 
  Sparkles, 
  Search, 
  ArrowUpRight, 
  ArrowLeftRight, 
  Lock,
  ChevronLeft,
  ChevronRight,
  ListFilter
} from 'lucide-react';
import { AuctionPlayer } from '../types';

interface AuctionValuationProps {
  players: AuctionPlayer[];
  onSelectPlayer: (playerName: string) => void;
}

export const AuctionValuation: React.FC<AuctionValuationProps> = ({ players, onSelectPlayer }) => {
  const [selectedRole, setSelectedRole] = useState<string>('all');
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [maxPrice, setMaxPrice] = useState<number>(30);
  const [natFilter, setNatFilter] = useState<'all' | 'indian' | 'overseas'>('all');
  const [acqFilter, setAcqFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredPlayer, setHoveredPlayer] = useState<AuctionPlayer | null>(null);

  // Filter players
  const filtered = useMemo(() => {
    return players.filter((p) => {
      // Role match
      const roleMatch = selectedRole === 'all' || p.role.toLowerCase().includes(selectedRole.toLowerCase());
      // Year match
      const yearMatch = selectedYear === 0 || p.auction_year === selectedYear;
      // Price ceiling
      const priceMatch = p.norm_price_cr <= maxPrice;
      // Nationality filter
      const natMatch = 
        natFilter === 'all' ? true :
        natFilter === 'indian' ? !p.is_overseas :
        p.is_overseas;
      // Acquisition type filter
      const acqMatch = 
        acqFilter === 'all' ? true :
        acqFilter === 'Trade' ? p.acquisition_type === 'Trade' :
        acqFilter === 'Retention' ? p.acquisition_type === 'Retention' :
        acqFilter === 'Auction Buy' ? p.acquisition_type === 'Auction Buy' :
        acqFilter === 'Unsold' ? p.acquisition_type === 'Unsold' :
        true;
      // Search filter
      const searchMatch = !searchQuery.trim() || 
        p.player_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.team.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.trade_notes || '').toLowerCase().includes(searchQuery.toLowerCase());

      return roleMatch && yearMatch && priceMatch && natMatch && acqMatch && searchMatch;
    });
  }, [players, selectedRole, selectedYear, maxPrice, natFilter, acqFilter, searchQuery]);

  // Counts for pills
  const yearPlayers = useMemo(() => {
    return players.filter(p => selectedYear === 0 || p.auction_year === selectedYear);
  }, [players, selectedYear]);

  const indianCount = useMemo(() => yearPlayers.filter(p => !p.is_overseas).length, [yearPlayers]);
  const overseasCount = useMemo(() => yearPlayers.filter(p => p.is_overseas).length, [yearPlayers]);
  const tradeCount = useMemo(() => yearPlayers.filter(p => p.acquisition_type === 'Trade').length, [yearPlayers]);

  // Shortlists for active year & active nationality
  const buys = useMemo(() => {
    return [...filtered]
      .filter((p) => p.total_varp >= 5.0 && p.price_efficiency >= 1.0 && p.acquisition_type !== 'Unsold')
      .sort((a, b) => b.price_efficiency - a.price_efficiency)
      .slice(0, 5);
  }, [filtered]);

  const avoids = useMemo(() => {
    return [...filtered]
      .filter((p) => p.norm_price_cr >= 6.0 && p.acquisition_type !== 'Unsold')
      .sort((a, b) => a.price_efficiency - b.price_efficiency)
      .slice(0, 5);
  }, [filtered]);

  // Pagination for ledger table
  const [currentPage, setCurrentPage] = useState<number>(1);
  const PAGE_SIZE = 15;

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedRole, selectedYear, maxPrice, natFilter, acqFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginatedPlayers = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-lime-500/10 text-lime-400 border border-lime-500/20">
              <TrendingUp className="w-5 h-5 text-emerald-500" />
            </span>
            <div className="flex items-center gap-2">
              <h2 className="font-display font-bold text-2xl text-foreground">
                Auction Valuation & Arbitrage Engine
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 font-bold uppercase">
                IPL 2026 Cap: ₹125 Cr
              </span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Value Above Replacement Player (VARP) vs 2026 Abu Dhabi Auction Buys, Confirmed Trades & Official Rosters
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="bg-card border border-border text-xs text-foreground rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium"
          >
            <option value={2026}>2026 Abu Dhabi Auction & Rosters (Latest)</option>
            <option value={2024}>2024 Auction (Sold & Unsold)</option>
            <option value={0}>All Historical Cycles</option>
          </select>

          <select
            value={acqFilter}
            onChange={(e) => setAcqFilter(e.target.value)}
            className="bg-card border border-border text-xs text-foreground rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium"
          >
            <option value="all">All Statuses ({yearPlayers.length})</option>
            <option value="Trade">🔄 Confirmed Trades ({tradeCount})</option>
            <option value="Retention">🔒 Franchise Retentions</option>
            <option value="Auction Buy">🔨 Auction Buys</option>
            <option value="Unsold">❌ Unsold Free Agent Pool</option>
          </select>

          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="bg-card border border-border text-xs text-foreground rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium"
          >
            <option value="all">All Roles</option>
            <option value="batter">Batters</option>
            <option value="bowler">Bowlers</option>
            <option value="all-rounder">All-Rounders</option>
            <option value="wicketkeeper">Wicketkeepers</option>
          </select>

          {/* Price Range Slider */}
          <div className="flex items-center space-x-2 px-3 py-1 rounded-xl bg-muted/60 border border-border text-xs">
            <span className="text-muted-foreground">Max ₹{maxPrice} Cr</span>
            <input
              type="range"
              min="2"
              max="30"
              step="1"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-20 accent-primary cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Confirmed Trade & Headline Auction Highlights Bar (2026 Window) */}
      {selectedYear === 2026 && (
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-violet-100/80 via-blue-50/70 to-emerald-50/60 dark:from-primary/10 dark:via-accent/10 dark:to-transparent border border-violet-200 dark:border-primary/20 flex flex-wrap items-center justify-between gap-3 text-xs shadow-sm">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-primary shrink-0" />
            <span className="font-bold text-foreground">IPL 2026 Confirmed Trades & Headline Auction Buys:</span>
            <span className="text-muted-foreground">
              Sanju Samson (CSK ₹18Cr) | Ravindra Jadeja (RR ₹14Cr) | Sam Curran (RR) | Shardul Thakur (MI) | Cameron Green (KKR ₹25.2Cr Record) | Pathirana (KKR ₹18Cr) | Veer & Sharma (CSK ₹14.2Cr each)
            </span>
          </div>
          <span className="font-mono text-[10px] px-2.5 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/25 font-bold">
            Abu Dhabi Auction (Dec 16, 2025)
          </span>
        </div>
      )}

      {/* Nationality Filter & Search Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-2xl bg-card border border-border/80 shadow-md">
        
        {/* Nationality Pill Buttons */}
        <div className="flex items-center gap-1.5 bg-muted/60 p-1 rounded-xl border border-border text-xs">
          <button
            onClick={() => setNatFilter('all')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition ${
              natFilter === 'all'
                ? 'bg-card text-foreground shadow-sm border border-border'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            All Players ({yearPlayers.length})
          </button>
          <button
            onClick={() => setNatFilter('indian')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition flex items-center gap-1 ${
              natFilter === 'indian'
                ? 'bg-card text-emerald-500 shadow-sm border border-border'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <span>🇮🇳 Indian Domestic</span>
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

        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            placeholder="Search player, team, or trade details (e.g. Priyansh Arya)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full sm:w-72 pl-8 pr-3 py-1.5 rounded-lg text-xs bg-muted/50 border border-border focus:bg-card focus:outline-none focus:ring-2 focus:ring-primary/40 font-sans"
          />
        </div>
      </div>

      {/* 2D Interactive Scatter Canvas / SVG */}
      <div className="p-6 rounded-2xl bg-card border border-border/80 shadow-lg space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
            <div className="flex items-center space-x-1.5 text-emerald-500">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow"></span>
              <span>Bargain Steals (High VARP, Low Price)</span>
            </div>
            <div className="flex items-center space-x-1.5 text-primary">
              <span className="w-2.5 h-2.5 rounded-full bg-primary shadow"></span>
              <span>Elite Blue Chips</span>
            </div>
            <div className="flex items-center space-x-1.5 text-muted-foreground">
              <span className="w-2.5 h-2.5 rounded-full bg-muted-foreground"></span>
              <span>Fair Value / Retained</span>
            </div>
            <div className="flex items-center space-x-1.5 text-rose-500">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
              <span>Overpriced Traps (Avoid)</span>
            </div>
          </div>
          <span className="text-xs text-muted-foreground italic">Click dot to inspect complete dossier</span>
        </div>

        {/* Scatter Plot Visualizer */}
        <div className="relative h-96 w-full rounded-xl bg-muted/20 border border-border p-6 overflow-hidden">
          {/* Quadrant Dividers */}
          <div className="absolute left-[30%] top-0 bottom-0 w-[1px] bg-border border-dashed"></div>
          <div className="absolute top-[50%] left-0 right-0 h-[1px] bg-border border-dashed"></div>

          {/* Quadrant Watermark Labels */}
          <span className="absolute top-4 left-6 text-[11px] font-mono uppercase text-emerald-500/40 font-bold select-none">
            I. Undervalued Steals (High VARP / Low Cost)
          </span>
          <span className="absolute top-4 right-6 text-[11px] font-mono uppercase text-primary/40 font-bold select-none">
            II. Elite Blue Chips (High VARP / High Cost)
          </span>
          <span className="absolute bottom-4 left-6 text-[11px] font-mono uppercase text-muted-foreground/40 font-bold select-none">
            III. Replacement Level Baseline
          </span>
          <span className="absolute bottom-4 right-6 text-[11px] font-mono uppercase text-rose-500/40 font-bold select-none">
            IV. Valuation Traps (Overpriced)
          </span>

          {/* SVG Plot */}
          <svg className="w-full h-full overflow-visible">
            {filtered.map((p, i) => {
              const cx = Math.min(95, Math.max(5, (p.norm_price_cr / 30) * 100));
              const cy = Math.min(95, Math.max(5, 100 - (p.total_varp / 60) * 100));

              let color = '#94a3b8';
              if (p.acquisition_type === 'Trade') color = '#a855f7'; // Purple for trades!
              else if (p.acquisition_type === 'Unsold') color = '#64748b'; // Gray for unsold
              else if (p.valuation_category === 'Undervalued (Steal)') color = '#10b981';
              else if (p.valuation_category === 'Elite Blue Chip') color = '#06b6d4';
              else if (p.valuation_category === 'Overpriced (Avoid)') color = '#f43f5e';

              return (
                <circle
                  key={p.player_name + i}
                  cx={`${cx}%`}
                  cy={`${cy}%`}
                  r={hoveredPlayer?.player_name === p.player_name ? 8 : p.acquisition_type === 'Trade' ? 6 : 4.5}
                  fill={color}
                  stroke="#ffffff"
                  strokeWidth={hoveredPlayer?.player_name === p.player_name ? 2 : 0.8}
                  className="cursor-pointer transition-all duration-200 hover:opacity-100 opacity-80"
                  onMouseEnter={() => setHoveredPlayer(p)}
                  onClick={() => onSelectPlayer(p.player_name)}
                />
              );
            })}
          </svg>

          {/* Hover Tooltip Card */}
          {hoveredPlayer && (
            <div className="absolute top-4 right-4 z-20 p-3.5 rounded-xl bg-card border border-border shadow-2xl space-y-1.5 pointer-events-none animate-in fade-in duration-150 max-w-xs">
              <div className="flex items-center justify-between gap-4">
                <span className="font-bold text-sm text-foreground">{hoveredPlayer.player_name}</span>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold border ${
                  hoveredPlayer.is_overseas
                    ? 'bg-cyan-500/10 text-cyan-500 border-cyan-500/20'
                    : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                }`}>
                  {hoveredPlayer.is_overseas ? `✈️ ${hoveredPlayer.nationality}` : `🇮🇳 IND`}
                </span>
              </div>
              <div className="text-xs text-muted-foreground flex items-center gap-2">
                <span>{hoveredPlayer.role}</span>
                <span>•</span>
                <span className="font-bold text-foreground">{hoveredPlayer.team}</span>
                <span>•</span>
                <span className="font-mono text-primary font-bold">₹{hoveredPlayer.price_cr.toFixed(2)} Cr</span>
              </div>

              {hoveredPlayer.trade_notes && (
                <div className="p-1.5 rounded bg-muted/60 text-[10px] font-mono text-primary border border-primary/20">
                  {hoveredPlayer.trade_notes}
                </div>
              )}

              <div className="pt-1 border-t border-border/50 text-[11px] font-mono flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Total VARP:</span>
                <span className="font-bold text-foreground">+{hoveredPlayer.total_varp.toFixed(2)}</span>
              </div>
              <div className="text-[11px] font-mono flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Price Efficiency:</span>
                <span className="font-bold text-emerald-500">{hoveredPlayer.price_efficiency.toFixed(2)}x ROI</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Buy & Avoid Shortlists */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Recommended Buys */}
        <div className="p-6 rounded-2xl bg-card border border-border/80 shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-border/60 pb-3">
            <div className="flex items-center space-x-2">
              <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                <CheckCircle2 className="w-4 h-4" />
              </span>
              <h3 className="font-bold text-sm text-foreground">
                Priority Value Buys ({natFilter === 'all' ? 'All' : natFilter === 'indian' ? 'Indian Core' : 'Overseas'})
              </h3>
            </div>
            <span className="text-[10px] font-mono text-emerald-500 font-bold">MAX VARP / RUPEE</span>
          </div>

          <div className="space-y-2.5">
            {buys.length > 0 ? (
              buys.map((p) => (
                <div
                  key={p.player_name}
                  onClick={() => onSelectPlayer(p.player_name)}
                  className="p-3 rounded-xl bg-muted/40 hover:bg-muted/70 border border-border/60 hover:border-emerald-500/40 cursor-pointer transition flex items-center justify-between group"
                >
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-xs text-foreground group-hover:text-primary transition">
                        {p.player_name}
                      </span>
                      <span className="text-[9px] font-mono px-1 rounded bg-muted text-muted-foreground">
                        {p.is_overseas ? `✈️ ${p.nationality}` : `🇮🇳 IND`}
                      </span>
                      {p.acquisition_type === 'Trade' && (
                        <span className="text-[9px] font-mono px-1 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 font-bold">
                          Traded
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-muted-foreground flex items-center space-x-2 mt-0.5">
                      <span>{p.team}</span>
                      <span>•</span>
                      <span>{p.role}</span>
                      <span>•</span>
                      <span className="font-mono text-emerald-500 font-bold">VARP: +{p.total_varp.toFixed(1)}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-mono font-bold text-foreground block">
                      ₹{p.price_cr.toFixed(2)} Cr
                    </span>
                    <span className="text-[10px] font-mono text-emerald-500 font-bold">
                      {p.price_efficiency.toFixed(1)}x ROI
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-muted-foreground italic py-4 text-center">
                No bargain buys found under current filters.
              </p>
            )}
          </div>
        </div>

        {/* High Risk Avoids */}
        <div className="p-6 rounded-2xl bg-card border border-border/80 shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-border/60 pb-3">
            <div className="flex items-center space-x-2">
              <span className="p-1.5 rounded-lg bg-rose-500/10 text-rose-500 border border-rose-500/20">
                <AlertTriangle className="w-4 h-4" />
              </span>
              <h3 className="font-bold text-sm text-foreground">
                High Risk / Overpriced Traps ({natFilter === 'all' ? 'All' : natFilter === 'indian' ? 'Indian' : 'Overseas'})
              </h3>
            </div>
            <span className="text-[10px] font-mono text-rose-500 font-bold">INFLATED PREMIUM</span>
          </div>

          <div className="space-y-2.5">
            {avoids.length > 0 ? (
              avoids.map((p) => (
                <div
                  key={p.player_name}
                  onClick={() => onSelectPlayer(p.player_name)}
                  className="p-3 rounded-xl bg-muted/40 hover:bg-muted/70 border border-border/60 hover:border-rose-500/40 cursor-pointer transition flex items-center justify-between group"
                >
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-xs text-foreground group-hover:text-rose-500 transition">
                        {p.player_name}
                      </span>
                      <span className="text-[9px] font-mono px-1 rounded bg-muted text-muted-foreground">
                        {p.is_overseas ? `✈️ ${p.nationality}` : `🇮🇳 IND`}
                      </span>
                    </div>
                    <div className="text-[11px] text-muted-foreground flex items-center space-x-2 mt-0.5">
                      <span>{p.team}</span>
                      <span>•</span>
                      <span>{p.role}</span>
                      <span>•</span>
                      <span className="font-mono text-rose-400 font-bold">VARP: {p.total_varp > 0 ? `+${p.total_varp.toFixed(1)}` : p.total_varp.toFixed(1)}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-mono font-bold text-foreground block">
                      ₹{p.price_cr.toFixed(2)} Cr
                    </span>
                    <span className="text-[10px] font-mono text-rose-500 font-bold">
                      {p.price_efficiency.toFixed(2)}x ROI
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-muted-foreground italic py-4 text-center">
                No overpriced players found under current filters.
              </p>
            )}
          </div>
        </div>

      </div>

      {/* Comprehensive Roster & Valuation Ledger */}
      <div className="p-6 rounded-2xl bg-card border border-border/80 shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-primary/10 text-primary border border-primary/20">
              <ListFilter className="w-4 h-4" />
            </span>
            <div>
              <h3 className="font-bold text-base text-foreground">
                Roster, Valuation & Contract Ledger
              </h3>
              <p className="text-xs text-muted-foreground">
                Showing {filtered.length > 0 ? (currentPage - 1) * PAGE_SIZE + 1 : 0}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length} players ({selectedYear === 0 ? 'All Cycles' : selectedYear} Data)
              </p>
            </div>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-muted-foreground mr-1">
                Page {currentPage} of {totalPages}
              </span>
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg bg-muted border border-border text-foreground hover:bg-muted/80 disabled:opacity-40 disabled:cursor-not-allowed transition"
                title="Previous Page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                className="p-1.5 rounded-lg bg-muted border border-border text-foreground hover:bg-muted/80 disabled:opacity-40 disabled:cursor-not-allowed transition"
                title="Next Page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Ledger Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border/60 text-muted-foreground font-mono">
                <th className="pb-2.5 font-semibold">Player</th>
                <th className="pb-2.5 font-semibold">Franchise</th>
                <th className="pb-2.5 font-semibold">Role</th>
                <th className="pb-2.5 font-semibold">Status / Acquisition</th>
                <th className="pb-2.5 font-semibold text-right">Price (₹ Cr)</th>
                <th className="pb-2.5 font-semibold text-right">Total VARP</th>
                <th className="pb-2.5 font-semibold text-right">Price ROI</th>
                <th className="pb-2.5 font-semibold pl-4">Contract / Trade Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 font-mono">
              {paginatedPlayers.length > 0 ? (
                paginatedPlayers.map((p, idx) => {
                  let statusBadgeClass = 'bg-muted text-muted-foreground border-border';
                  let statusLabel: string = p.acquisition_type || 'Auction Buy';

                  if (p.acquisition_type === 'Trade') {
                    statusBadgeClass = 'bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-500/30';
                    statusLabel = '🔄 Trade';
                  } else if (p.acquisition_type === 'Retention') {
                    statusBadgeClass = 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30';
                    statusLabel = '🔒 Retention';
                  } else if (p.acquisition_type === 'Unsold') {
                    statusBadgeClass = 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30';
                    statusLabel = '❌ Unsold';
                  } else if (p.acquisition_type === 'Released') {
                    statusBadgeClass = 'bg-amber-500/15 text-amber-800 dark:text-amber-400 border-amber-500/30';
                    statusLabel = '🔓 Released';
                  } else {
                    statusBadgeClass = 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30';
                    statusLabel = '🔨 Auction Buy';
                  }

                  return (
                    <tr
                      key={p.player_name + idx}
                      onClick={() => onSelectPlayer(p.player_name)}
                      className="hover:bg-blue-50/60 dark:hover:bg-muted/40 cursor-pointer transition-colors group"
                    >
                      {/* Player Name & Nationality */}
                      <td className="py-2.5 font-medium text-foreground">
                        <div className="flex items-center gap-1.5 font-sans">
                          <span className="font-bold text-foreground group-hover:text-primary transition-colors">
                            {p.player_name}
                          </span>
                          <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded border font-semibold ${
                            p.is_overseas
                              ? 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/25'
                              : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25'
                          }`}>
                            {p.is_overseas ? `✈️ ${p.nationality || 'OS'}` : '🇮🇳 IND'}
                          </span>
                        </div>
                      </td>

                      {/* Team */}
                      <td className="py-2.5 font-sans font-semibold text-foreground">
                        <span className={`px-2 py-0.5 rounded text-[11px] ${
                          p.team === 'Unsold'
                            ? 'bg-muted text-muted-foreground'
                            : 'bg-muted/70 text-foreground'
                        }`}>
                          {p.team}
                        </span>
                      </td>

                      {/* Role */}
                      <td className="py-2.5 capitalize text-muted-foreground font-sans">
                        {p.role}
                      </td>

                      {/* Status */}
                      <td className="py-2.5">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusBadgeClass}`}>
                          {statusLabel}
                        </span>
                      </td>

                      {/* Price */}
                      <td className="py-2.5 text-right font-bold text-foreground">
                        {p.acquisition_type === 'Unsold' ? (
                          <span className="text-muted-foreground line-through">₹0.00 Cr</span>
                        ) : (
                          `₹${p.price_cr.toFixed(2)} Cr`
                        )}
                      </td>

                      {/* VARP */}
                      <td className="py-2.5 text-right font-bold">
                        <span className={p.total_varp >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                          {p.total_varp >= 0 ? `+${p.total_varp.toFixed(2)}` : p.total_varp.toFixed(2)}
                        </span>
                      </td>

                      {/* Price ROI */}
                      <td className="py-2.5 text-right font-bold">
                        {p.acquisition_type === 'Unsold' ? (
                          <span className="text-muted-foreground">—</span>
                        ) : (
                          <span className={p.price_efficiency >= 1.0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                            {p.price_efficiency.toFixed(2)}x
                          </span>
                        )}
                      </td>

                      {/* Notes / Trade / Contract Details */}
                      <td className="py-2.5 pl-4 text-[11px] text-muted-foreground font-sans max-w-xs truncate">
                        {p.trade_notes || (
                          p.acquisition_type === 'Unsold' 
                            ? `Unsold in ${p.auction_year} auction (Base price: ₹${(p.price_cr || 0.2).toFixed(2)} Cr)`
                            : p.acquisition_type === 'Retention'
                              ? `${p.team} retained core asset`
                              : `${p.team} ${p.auction_year} auction acquisition`
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-muted-foreground font-sans italic">
                    No players found matching current filters or search query.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Bottom Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-3 border-t border-border/40 text-xs">
            <span className="text-muted-foreground font-mono">
              Page {currentPage} of {totalPages} ({filtered.length} total entries)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(1)}
                className="px-2 py-1 rounded bg-muted border border-border text-foreground hover:bg-muted/80 disabled:opacity-40 disabled:cursor-not-allowed transition text-[11px]"
              >
                First
              </button>
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                className="px-2 py-1 rounded bg-muted border border-border text-foreground hover:bg-muted/80 disabled:opacity-40 disabled:cursor-not-allowed transition text-[11px]"
              >
                Prev
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                className="px-2 py-1 rounded bg-muted border border-border text-foreground hover:bg-muted/80 disabled:opacity-40 disabled:cursor-not-allowed transition text-[11px]"
              >
                Next
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(totalPages)}
                className="px-2 py-1 rounded bg-muted border border-border text-foreground hover:bg-muted/80 disabled:opacity-40 disabled:cursor-not-allowed transition text-[11px]"
              >
                Last
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
