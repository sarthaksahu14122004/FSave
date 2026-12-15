import React, { useState, useEffect, useMemo } from 'react';
import appDataJson from './data/app_data.json';
import { AppData, AuctionPlayer, SituationPlayer } from './types';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { SituationExplorer } from './components/SituationExplorer';
import { AuctionValuation } from './components/AuctionValuation';
import { SquadBuilder } from './components/SquadBuilder';
import { TableauView } from './components/TableauView';
import { PlayerModal } from './components/PlayerModal';
import { ScoutDrawer } from './components/ScoutDrawer';
import { Sparkles, Database, ShieldCheck, Heart } from 'lucide-react';

const appData = appDataJson as unknown as AppData;

export function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'situations' | 'auction' | 'squad' | 'tableau'>('home');
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('fsave_theme');
      if (stored) return stored === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return true;
  });

  const [selectedPlayerName, setSelectedPlayerName] = useState<string | null>(null);
  const [isScoutOpen, setIsScoutOpen] = useState(false);

  // Sync dark theme class on document element
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('fsave_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('fsave_theme', 'light');
    }
  }, [isDark]);

  // Helper: match player names strictly by exact string or matching first initial + surname
  function isSamePlayerName(targetRaw: string, candidateRaw: string): boolean {
    const target = targetRaw.trim().toLowerCase();
    const candidate = candidateRaw.trim().toLowerCase();
    if (!target || !candidate) return false;
    if (target === candidate) return true;
    const tParts = target.split(/\s+/);
    const cParts = candidate.split(/\s+/);
    if (tParts.length >= 2 && cParts.length >= 2) {
      const tLast = tParts[tParts.length - 1];
      const cLast = cParts[cParts.length - 1];
      return tLast === cLast && tLast.length > 2 && tParts[0][0] === cParts[0][0];
    }
    return false;
  }

  // Resolve selected player object
  const selectedPlayerObj = useMemo<AuctionPlayer | null>(() => {
    if (!selectedPlayerName) return null;
    const target = selectedPlayerName.toLowerCase();

    // 1. Direct exact match first (prioritizing latest auction_year 2026), then initial+surname fallback
    const sortedAuction = [...appData.auction].sort((a, b) => b.auction_year - a.auction_year);
    const fromAuction =
      sortedAuction.find(p => p.player_name.toLowerCase() === target) ||
      sortedAuction.find(p => isSamePlayerName(target, p.player_name));
    if (fromAuction) return fromAuction;

    // 2. From VARP list
    const fromVarp =
      appData.top_varp_players.find(p => p.player.toLowerCase() === target || (p.cricsheet_name || '').toLowerCase() === target) ||
      appData.top_varp_players.find(p => isSamePlayerName(target, p.player));
    if (fromVarp) {
      const isOs = fromVarp.is_overseas ?? false;
      return {
        player_name: fromVarp.player,
        auction_year: 2026,
        team: 'Free Agent / Historical',
        role: fromVarp.batting_varp > fromVarp.bowling_varp ? 'Batter' : 'Bowler',
        nationality: fromVarp.nationality || (isOs ? 'Overseas' : 'India'),
        is_overseas: isOs,
        price_cr: 2.0,
        norm_price_cr: 2.0,
        total_varp: fromVarp.total_varp,
        batting_varp: fromVarp.batting_varp,
        bowling_varp: fromVarp.bowling_varp,
        price_efficiency: roundNum(fromVarp.total_varp / 2.0),
        valuation_category: fromVarp.total_varp > 15.0 ? 'Elite Blue Chip' : 'Fair Value'
      };
    }

    // 3. Fallback
    return {
      player_name: selectedPlayerName,
      auction_year: 2026,
      team: 'Franchise Squad Asset',
      role: 'All-Rounder',
      nationality: 'India',
      is_overseas: false,
      price_cr: 2.0,
      norm_price_cr: 2.0,
      total_varp: 1.0,
      batting_varp: 0.5,
      bowling_varp: 0.5,
      price_efficiency: 0.5,
      valuation_category: 'Fair Value'
    };
  }, [selectedPlayerName]);

  function roundNum(val: number) {
    return Math.round(val * 100) / 100;
  }

  // Resolve situation records for selected player
  const playerSituations = useMemo<SituationPlayer[]>(() => {
    if (!selectedPlayerName) return [];
    const list: SituationPlayer[] = [];
    Object.values(appData.situations).forEach(sitArr => {
      sitArr.forEach(sp => {
        if (
          isSamePlayerName(selectedPlayerName, sp.player) ||
          (sp.cricsheet_name && isSamePlayerName(selectedPlayerName, sp.cricsheet_name))
        ) {
          list.push(sp);
        }
      });
    });
    return list;
  }, [selectedPlayerName]);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans transition-colors duration-200">
      
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isDark={isDark}
        setIsDark={setIsDark}
        onOpenScout={() => setIsScoutOpen(true)}
        onSelectPlayer={(pName) => setSelectedPlayerName(pName)}
        data={appData}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        {activeTab === 'home' && (
          <HomeView
            data={appData}
            onNavigate={setActiveTab}
            onSelectPlayer={(pName) => setSelectedPlayerName(pName)}
            onSelectSituation={() => setActiveTab('situations')}
          />
        )}

        {activeTab === 'situations' && (
          <SituationExplorer
            situations={appData.situations}
            baselines={appData.baselines}
            onSelectPlayer={(pName) => setSelectedPlayerName(pName)}
          />
        )}

        {activeTab === 'auction' && (
          <AuctionValuation
            players={appData.auction}
            onSelectPlayer={(pName) => setSelectedPlayerName(pName)}
          />
        )}

        {activeTab === 'squad' && (
          <SquadBuilder
            data={appData}
            onSelectPlayer={(pName) => setSelectedPlayerName(pName)}
          />
        )}

        {activeTab === 'tableau' && (
          <TableauView
            data={appData}
          />
        )}
      </main>

      {/* Floating Scout AI Pull-Tab (right edge) */}
      <button
        onClick={() => setIsScoutOpen(true)}
        className="fixed right-0 top-1/2 -translate-y-1/2 z-30 flex items-center gap-2 pl-3 pr-2 py-2.5 rounded-l-2xl bg-gradient-to-r from-primary to-accent text-white shadow-2xl hover:pl-4 transition-all group"
        title="Open Scout AI Assistant"
      >
        <Sparkles className="w-4 h-4 animate-pulse text-amber-200" />
        <span className="text-xs font-bold [writing-mode:vertical-rl] rotate-180 tracking-wider">
          SCOUT AI
        </span>
      </button>

      {/* Scout AI Drawer */}
      <ScoutDrawer
        isOpen={isScoutOpen}
        onClose={() => setIsScoutOpen(false)}
        data={appData}
        onSelectPlayer={(pName) => setSelectedPlayerName(pName)}
      />

      {/* Deep-Dive Player Dossier Modal */}
      <PlayerModal
        player={selectedPlayerObj}
        situations={playerSituations}
        onClose={() => setSelectedPlayerName(null)}
      />

      {/* Footer */}
      <footer className="mt-auto border-t border-border/80 bg-white/80 dark:bg-card/60 backdrop-blur-sm py-6 text-xs text-muted-foreground">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-foreground">FSAVE Engine</span>
            <span>•</span>
            <span>1,115,689 Deliveries Analysed (2008–2026)</span>
            <span>•</span>
            <span className="text-primary font-mono">100% Empirical DuckDB</span>
          </div>

          <div className="flex items-center gap-4 text-muted-foreground font-mono">
            <span>Shrinkage: k=10</span>
            <span>Wilson 95% CI</span>
            <span>IPL 2026 Abu Dhabi Auction & Cap: ₹125 Cr</span>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default App;
