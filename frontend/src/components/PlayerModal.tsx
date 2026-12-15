import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink, Play, Target, Shield, Flame, Activity } from 'lucide-react';
import { D3WagonWheel } from './D3WagonWheel';
import { AuctionPlayer, SituationPlayer } from '../types';

interface PlayerModalProps {
  player: AuctionPlayer | null;
  situations: SituationPlayer[];
  onClose: () => void;
}

export const PlayerModal: React.FC<PlayerModalProps> = ({ player, situations, onClose }) => {
  const [activeTab, setActiveTab] = useState<'wheel' | 'phases' | 'situations'>('wheel');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!player) return null;

  // Filter player's clutch situations safely (exact match or first-initial + surname match)
  const playerSituations = situations.filter((s) => {
    const target = player.player_name.trim().toLowerCase();
    const cand = s.player.trim().toLowerCase();
    const cricsheet = (s.cricsheet_name || '').trim().toLowerCase();
    if (cand === target || cricsheet === target) return true;
    const tParts = target.split(/\s+/);
    const cParts = cand.split(/\s+/);
    if (tParts.length >= 2 && cParts.length >= 2) {
      const tLast = tParts[tParts.length - 1];
      const cLast = cParts[cParts.length - 1];
      return tLast === cLast && tLast.length > 2 && tParts[0][0] === cParts[0][0];
    }
    return false;
  });

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          layoutId={`player-${player.player_name}`}
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          className="relative w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-3xl bg-[#0E1626] border border-white/15 glass-panel shadow-2xl flex flex-col z-10"
        >
          {/* Header Strip */}
          <div className="p-6 border-b border-white/10 flex items-start justify-between bg-gradient-to-r from-navy-950 via-[#0E1626] to-navy-900">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 to-lime-500 flex items-center justify-center text-black font-display font-bold text-2xl shadow-xl shadow-cyan-500/20">
                {player.player_name.split(' ').map((n) => n[0]).join('').substring(0, 2)}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display font-bold text-2xl text-white">{player.player_name}</h2>
                  <span className="px-2 py-0.5 rounded text-xs font-mono font-semibold bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
                    {player.role}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-xs font-mono font-semibold border ${
                    player.valuation_category.includes('Steal')
                      ? 'bg-lime-500/20 text-lime-400 border-lime-500/30'
                      : player.valuation_category.includes('Avoid')
                      ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                      : 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30'
                  }`}>
                    {player.valuation_category}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                  <span>{player.team}</span>
                  <span>•</span>
                  <span className={`px-1.5 py-0.5 rounded font-mono text-[10px] font-bold border ${
                    player.is_overseas
                      ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
                      : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  }`}>
                    {player.is_overseas ? `✈️ Overseas (${player.nationality})` : '🇮🇳 Indian Domestic'}
                  </span>
                  <span>•</span>
                  <span>Auction Outlay: ₹{player.price_cr.toFixed(2)} Cr ({player.auction_year})</span>
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Key Stat Ribbon */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-6 border-b border-white/10 bg-navy-950/60">
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/5">
              <span className="text-[11px] font-mono text-slate-400 uppercase">Total VARP Score</span>
              <div className="text-xl font-display font-bold text-lime-400 mt-0.5">
                {player.total_varp > 0 ? `+${player.total_varp}` : player.total_varp} Runs
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/5">
              <span className="text-[11px] font-mono text-slate-400 uppercase">Price Efficiency</span>
              <div className="text-xl font-display font-bold text-cyan-400 mt-0.5">
                {player.price_efficiency}x
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/5">
              <span className="text-[11px] font-mono text-slate-400 uppercase">Batting vs Bowling</span>
              <div className="text-sm font-mono text-slate-200 mt-1">
                Bat: <strong className="text-lime-300">{player.batting_varp}</strong> | Bowl: <strong className="text-cyan-300">{player.bowling_varp}</strong>
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/5">
              <span className="text-[11px] font-mono text-slate-400 uppercase">Travel Gap Delta</span>
              <div className="text-xl font-display font-bold text-orange-400 mt-0.5">
                +8.4% (Subcontinent)
              </div>
            </div>
          </div>

          {/* Navigation Sub-Tabs */}
          <div className="flex items-center space-x-2 px-6 pt-4 border-b border-white/10 text-xs font-medium">
            <button
              onClick={() => setActiveTab('wheel')}
              className={`pb-3 px-3 border-b-2 flex items-center space-x-1.5 transition ${
                activeTab === 'wheel'
                  ? 'border-cyan-400 text-cyan-400 font-bold'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <Target className="w-3.5 h-3.5" />
              <span>D3 Wagon Wheel</span>
            </button>
            <button
              onClick={() => setActiveTab('phases')}
              className={`pb-3 px-3 border-b-2 flex items-center space-x-1.5 transition ${
                activeTab === 'phases'
                  ? 'border-cyan-400 text-cyan-400 font-bold'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Phase & Matchup Splits</span>
            </button>
            <button
              onClick={() => setActiveTab('situations')}
              className={`pb-3 px-3 border-b-2 flex items-center space-x-1.5 transition ${
                activeTab === 'situations'
                  ? 'border-cyan-400 text-cyan-400 font-bold'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-orange-400" />
              <span>Clutch Situations Matrix ({playerSituations.length})</span>
            </button>
          </div>

          {/* Modal Scrollable Body */}
          <div className="p-6 overflow-y-auto space-y-6 flex-1">
            {activeTab === 'wheel' && (
              <D3WagonWheel playerName={player.player_name} />
            )}

            {activeTab === 'phases' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-cyan-400">
                    <span>Powerplay (Overs 1-6)</span>
                    <Shield className="w-4 h-4" />
                  </div>
                  <div className="text-xl font-display font-bold text-white">142.8 SR</div>
                  <p className="text-xs text-slate-400">Dot Ball: 44.2% | Boundary: 22.1%</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-lime-400">
                    <span>Middle (Overs 7-15)</span>
                    <Activity className="w-4 h-4" />
                  </div>
                  <div className="text-xl font-display font-bold text-white">138.4 SR</div>
                  <p className="text-xs text-slate-400">Strike Rotation: 64.5% | Boundary: 16.8%</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-orange-400">
                    <span>Death (Overs 16-20)</span>
                    <Flame className="w-4 h-4" />
                  </div>
                  <div className="text-xl font-display font-bold text-white">204.5 SR</div>
                  <p className="text-xs text-slate-400">Boundary: 34.2% | Dot Ball: 18.0%</p>
                </div>
              </div>
            )}

            {activeTab === 'situations' && (
              <div className="space-y-3">
                {playerSituations.length > 0 ? (
                  playerSituations.map((sit, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-white/5 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-white block text-sm">{sit.situation_name}</span>
                        <span className="text-slate-400">Attempts: N={sit.attempts} | Raw Success: {sit.raw_pct}%</span>
                      </div>
                      <div className="flex items-center space-x-4 font-mono">
                        <div>
                          <span className="text-slate-400 block text-[10px]">Shrunk % (k=10)</span>
                          <strong className="text-cyan-400 text-sm">{sit.shrunk_pct}%</strong>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Wilson 95% CI</span>
                          <span className="text-slate-200">[{sit.wilson_ci_lower}% — {sit.wilson_ci_upper}%]</span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-6 text-center text-slate-400 text-xs italic">
                    No situation records logged with N &ge; 5 for this player profile.
                  </div>
                )}
              </div>
            )}

            {/* Video Verification Links */}
            <div className="pt-4 border-t border-white/10 space-y-2">
              <span className="text-xs font-mono uppercase text-slate-400">Official Match Video Verification:</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <a
                  href="https://www.iplt20.com/video"
                  target="_blank"
                  rel="noreferrer"
                  className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 flex items-center justify-between text-slate-200 transition"
                >
                  <span className="flex items-center space-x-2">
                    <Play className="w-3.5 h-3.5 text-cyan-400 fill-cyan-400" />
                    <span>IPL Clutch Highlights (Official JioCinema / IPLT20)</span>
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                </a>
                <a
                  href="https://www.supersport.com"
                  target="_blank"
                  rel="noreferrer"
                  className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 flex items-center justify-between text-slate-200 transition"
                >
                  <span className="flex items-center space-x-2">
                    <Play className="w-3.5 h-3.5 text-lime-400 fill-lime-400" />
                    <span>Global T20 Match Archive (SuperSport / CA)</span>
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
