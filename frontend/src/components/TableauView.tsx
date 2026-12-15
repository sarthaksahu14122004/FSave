import React, { useState } from 'react';
import { 
  Layers, 
  ExternalLink, 
  Download, 
  Maximize2, 
  Filter, 
  BarChart2, 
  PieChart, 
  TrendingUp,
  FileSpreadsheet,
  FileText,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { AppData } from '../types';

interface TableauViewProps {
  data: AppData;
}

export const TableauView: React.FC<TableauViewProps> = ({ data }) => {
  const [selectedPhase, setSelectedPhase] = useState<'all' | 'powerplay' | 'middle' | 'death'>('all');
  const [isExporting, setIsExporting] = useState(false);

  // Phase benchmarks
  const phaseData = [
    { phase: 'Powerplay (Overs 1–6)', rpo: '7.85', dotPct: '44.2%', wktRate: '21.4b', leader: 'JJ Bumrah (4.88 Econ) / Bhuvneshwar Kumar' },
    { phase: 'Middle Overs (Overs 7–15)', rpo: '7.62', dotPct: '33.1%', wktRate: '25.8b', leader: 'Heinrich Klaasen (236.4 SR vs Spin) / Rashid Khan' },
    { phase: 'Death Overs (Overs 16–20)', rpo: '10.42', dotPct: '27.4%', wktRate: '12.1b', leader: 'Mohsin Khan (100% in clutch) / Jasprit Bumrah' },
  ];

  const handleExportCSV = () => {
    setIsExporting(true);
    setTimeout(() => {
      // Create CSV from top_varp_players
      const headers = ['Player', 'Batting VARP', 'Bowling VARP', 'Total VARP', 'Balls Faced', 'Runs Scored', 'Balls Bowled', 'Wickets'];
      const rows = data.top_varp_players.map(p => [
        p.player,
        p.batting_varp.toFixed(2),
        p.bowling_varp.toFixed(2),
        p.total_varp.toFixed(2),
        p.balls_faced,
        p.runs_scored,
        p.balls_bowled,
        p.wickets_taken
      ]);

      const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `FSAVE_Scouting_Dataset_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setIsExporting(false);
    }, 400);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Header Strip */}
      <div className="p-6 rounded-2xl bg-card border border-border/80 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/20">
              <Layers className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-foreground">
                Tableau Analytics Hub & Executive Reporting
              </h2>
              <p className="text-xs text-muted-foreground">
                Embedded BI Dashboards, Multi-Phase Analysis & Exportable Board Dossiers
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            disabled={isExporting}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 hover:bg-emerald-500/20 transition-all flex items-center gap-1.5 shadow-sm"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            {isExporting ? 'Exporting...' : 'Export CSV Dataset'}
          </button>
          <a
            href="https://public.tableau.com"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-muted hover:bg-muted/80 text-foreground border border-border transition-all flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5 text-primary" />
            Open Tableau Public
          </a>
        </div>
      </div>

      {/* Main Interactive BI Canvas / Embedded Tableau Simulation */}
      <div className="p-6 rounded-2xl bg-card border border-border/80 shadow-lg space-y-6">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-4">
          <div className="flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-primary" />
            <h3 className="font-bold text-sm text-foreground">
              Phase-by-Phase Performance Matrix & Resource Consumption
            </h3>
          </div>

          <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-lg border border-border text-xs">
            {(['all', 'powerplay', 'middle', 'death'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setSelectedPhase(tab)}
                className={`px-2.5 py-1 rounded-md capitalize font-medium transition-all ${
                  selectedPhase === tab
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Phase Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {phaseData.map((p, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-xl border transition-all ${
                selectedPhase === 'all' || selectedPhase === ['powerplay', 'middle', 'death'][idx]
                  ? 'bg-muted/40 border-primary/40 shadow-sm'
                  : 'bg-muted/10 border-border/40 opacity-60'
              }`}
            >
              <span className="text-xs font-bold text-foreground block mb-2 font-sans">
                {p.phase}
              </span>
              <div className="grid grid-cols-3 gap-2 font-mono text-center mb-3">
                <div className="p-2 rounded-lg bg-card border border-border/60">
                  <span className="text-[10px] text-muted-foreground block">RPO</span>
                  <span className="text-sm font-black text-primary">{p.rpo}</span>
                </div>
                <div className="p-2 rounded-lg bg-card border border-border/60">
                  <span className="text-[10px] text-muted-foreground block">Dot %</span>
                  <span className="text-sm font-black text-amber-500">{p.dotPct}</span>
                </div>
                <div className="p-2 rounded-lg bg-card border border-border/60">
                  <span className="text-[10px] text-muted-foreground block">Wkt Ball</span>
                  <span className="text-sm font-black text-emerald-500">{p.wktRate}</span>
                </div>
              </div>
              <div className="text-[11px] text-muted-foreground font-mono">
                <span className="text-[10px] font-sans font-semibold text-foreground block">Benchmark Ace:</span>
                <span className="truncate block">{p.leader}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Embedded Interactive Canvas Mock */}
        <div className="relative rounded-xl border border-border bg-muted/20 p-6 flex flex-col items-center justify-center text-center min-h-[360px] overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none" />
          
          <div className="relative z-10 max-w-lg space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center mx-auto shadow-md">
              <PieChart className="w-6 h-6" />
            </div>
            
            <h4 className="text-base font-bold text-foreground">
              Tableau Public Live Workbook Integration Ready
            </h4>

            <p className="text-xs text-muted-foreground leading-relaxed">
              Connect your Tableau Public workbook URL or embed code to visualize live parameter controls, heatmaps, 
              and multi-variable cluster analyses directly inside FSAVE.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-2 text-xs">
              <div className="px-3 py-1.5 rounded-lg bg-card border border-border text-foreground font-mono flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>Cricsheet 1.11M Parquet Pipeline Connected</span>
              </div>
              <div className="px-3 py-1.5 rounded-lg bg-card border border-border text-foreground font-mono flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>Auction 2025 Jeddah Normalized</span>
              </div>
            </div>

            <div className="pt-3">
              <button
                onClick={handleExportCSV}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-all shadow-md shadow-primary/25"
              >
                <Download className="w-4 h-4" />
                Download Complete Underlying CSV for Tableau Desktop
              </button>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
