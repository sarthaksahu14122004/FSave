import React, { useState, useRef, useEffect } from 'react';
import { 
  Activity, 
  BarChart2, 
  Search, 
  Sparkles, 
  ShieldAlert, 
  Users, 
  DollarSign, 
  Sun, 
  Moon, 
  Layers,
  ChevronDown
} from 'lucide-react';
import { AppData, TopVarpPlayer, AuctionPlayer } from '../types';

interface NavbarProps {
  activeTab: 'home' | 'situations' | 'auction' | 'squad' | 'tableau';
  setActiveTab: (tab: 'home' | 'situations' | 'auction' | 'squad' | 'tableau') => void;
  isDark: boolean;
  setIsDark: (val: boolean) => void;
  onOpenScout: () => void;
  onSelectPlayer: (player: string) => void;
  data: AppData;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  isDark,
  setIsDark,
  onOpenScout,
  onSelectPlayer,
  data
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Collect unique players from varp & auction
  const allPlayerNames = React.useMemo(() => {
    const set = new Set<string>();
    data.top_varp_players.forEach(p => set.add(p.player));
    data.auction.forEach(p => set.add(p.player_name));
    return Array.from(set).sort();
  }, [data]);

  const searchResults = React.useMemo(() => {
    if (!searchQuery.trim() || searchQuery.length < 2) return [];
    const q = searchQuery.toLowerCase();
    return allPlayerNames
      .filter(name => name.toLowerCase().includes(q))
      .slice(0, 8);
  }, [searchQuery, allPlayerNames]);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems = [
    { id: 'home', label: 'Overview', icon: Activity },
    { id: 'situations', label: 'Situation Matrix', icon: ShieldAlert },
    { id: 'auction', label: 'Auction Valuation', icon: DollarSign },
    { id: 'squad', label: 'Squad Builder', icon: Users },
    { id: 'tableau', label: 'Tableau Hub', icon: Layers },
  ] as const;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/90 bg-white/85 dark:bg-card/85 backdrop-blur-md shadow-sm transition-colors duration-200">
      {/* Top Broadcast Accent Strip */}
      <div className="h-1 w-full bg-gradient-to-r from-blue-600 via-violet-600 to-emerald-500" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Brand */}
        <div 
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-3 cursor-pointer select-none group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground font-black shadow-md shadow-primary/20 group-hover:scale-105 transition-transform">
            ⚡
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold tracking-tight text-lg text-foreground font-sans">
                FSAVE
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 font-semibold uppercase tracking-wider">
                v3.0 • 2026 Abu Dhabi Auction
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground hidden sm:block font-medium">
              Franchise Scouting & Valuation Engine
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-100/90 dark:bg-muted/60 p-1 rounded-xl border border-slate-200 dark:border-border/60">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-primary to-accent text-white shadow-md shadow-primary/25'
                    : 'text-slate-600 dark:text-muted-foreground hover:text-foreground hover:bg-white/80 dark:hover:bg-muted/50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : ''}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Search & Actions */}
        <div className="flex items-center gap-2.5">
          {/* Quick Player Search */}
          <div ref={searchRef} className="relative hidden sm:block">
            <div className="relative flex items-center">
              <Search className="absolute left-2.5 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
              <input
                type="text"
                placeholder="Lookup player (e.g. Klaasen)..."
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                className="w-48 lg:w-60 pl-8 pr-3 py-1.5 rounded-lg text-xs bg-muted/50 border border-border focus:bg-card focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all font-sans"
              />
            </div>

            {/* Dropdown Results */}
            {searchOpen && searchResults.length > 0 && (
              <div className="absolute right-0 mt-1.5 w-64 bg-card border border-border rounded-xl shadow-2xl py-1.5 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="px-3 py-1 text-[10px] font-mono font-semibold text-muted-foreground uppercase border-b border-border/50">
                  Select Player Dossier
                </div>
                {searchResults.map((name) => (
                  <button
                    key={name}
                    onClick={() => {
                      onSelectPlayer(name);
                      setSearchOpen(false);
                      setSearchQuery('');
                    }}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-muted/70 flex items-center justify-between transition-colors"
                  >
                    <span className="font-semibold text-foreground">{name}</span>
                    <span className="text-[10px] text-primary font-mono font-medium">View &rarr;</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Ask Scout AI Drawer Trigger */}
          <button
            onClick={onOpenScout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-accent/90 to-primary/90 hover:from-accent hover:to-primary text-white shadow-md shadow-accent/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Sparkles className="w-3.5 h-3.5 animate-pulse text-amber-200" />
            <span className="hidden sm:inline">Ask Scout AI</span>
            <span className="sm:hidden">Scout</span>
          </button>

          {/* Dark / Light Toggle */}
          <button
            onClick={() => setIsDark(!isDark)}
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className="p-2 rounded-lg bg-muted/60 hover:bg-muted border border-border/60 text-muted-foreground hover:text-foreground transition-colors"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-500" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav strip */}
      <div className="md:hidden flex items-center justify-around border-t border-border/60 bg-muted/30 px-2 py-1.5 overflow-x-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-semibold transition-colors ${
                isActive ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
