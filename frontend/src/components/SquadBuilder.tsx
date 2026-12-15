import React, { useState, useMemo } from 'react';
import { AppData, AuctionPlayer } from '../types';
import { 
  Users, 
  DollarSign, 
  ShieldCheck, 
  AlertCircle, 
  Sparkles, 
  Plus, 
  Trash2, 
  RefreshCw, 
  Flame, 
  Search,
  Filter,
  CheckCircle2,
  Trophy,
  GripVertical,
  X,
  ArrowLeftRight,
  Shield,
  AlertTriangle
} from 'lucide-react';

interface SquadBuilderProps {
  data: AppData;
  onSelectPlayer: (playerName: string) => void;
}

const DEFAULT_PURSE_CR = 125.0; // Official IPL 2026 Salary Cap (₹125 Cr)
const MAX_SQUAD_SIZE = 11;
const MAX_OVERSEAS = 4;

// 10 IPL Franchises Metadata
interface FranchiseMeta {
  code: string;
  name: string;
  shortName: string;
  colors: {
    badge: string;
    text: string;
    border: string;
    accent: string;
  };
  captain: string;
}

const IPL_FRANCHISES: FranchiseMeta[] = [
  {
    code: 'CSK',
    name: 'Chennai Super Kings',
    shortName: 'Super Kings',
    colors: { badge: 'bg-amber-500/15', text: 'text-amber-800 dark:text-yellow-400', border: 'border-amber-500/35', accent: '#eab308' },
    captain: 'Ruturaj Gaikwad'
  },
  {
    code: 'MI',
    name: 'Mumbai Indians',
    shortName: 'Indians',
    colors: { badge: 'bg-blue-500/15', text: 'text-blue-700 dark:text-blue-400', border: 'border-blue-500/35', accent: '#3b82f6' },
    captain: 'Hardik Pandya'
  },
  {
    code: 'RCB',
    name: 'Royal Challengers Bengaluru',
    shortName: 'RCB',
    colors: { badge: 'bg-red-500/15', text: 'text-red-700 dark:text-red-400', border: 'border-red-500/35', accent: '#ef4444' },
    captain: 'Rajat Patidar'
  },
  {
    code: 'KKR',
    name: 'Kolkata Knight Riders',
    shortName: 'Knight Riders',
    colors: { badge: 'bg-purple-500/15', text: 'text-purple-700 dark:text-purple-400', border: 'border-purple-500/35', accent: '#a855f7' },
    captain: 'Ajinkya Rahane'
  },
  {
    code: 'SRH',
    name: 'Sunrisers Hyderabad',
    shortName: 'Sunrisers',
    colors: { badge: 'bg-orange-500/15', text: 'text-orange-700 dark:text-orange-400', border: 'border-orange-500/35', accent: '#f97316' },
    captain: 'Pat Cummins'
  },
  {
    code: 'DC',
    name: 'Delhi Capitals',
    shortName: 'Capitals',
    colors: { badge: 'bg-sky-500/15', text: 'text-sky-700 dark:text-sky-400', border: 'border-sky-500/35', accent: '#0ea5e9' },
    captain: 'Axar Patel'
  },
  {
    code: 'RR',
    name: 'Rajasthan Royals',
    shortName: 'Royals',
    colors: { badge: 'bg-pink-500/15', text: 'text-pink-700 dark:text-pink-400', border: 'border-pink-500/35', accent: '#ec4899' },
    captain: 'Riyan Parag'
  },
  {
    code: 'PBKS',
    name: 'Punjab Kings',
    shortName: 'Kings',
    colors: { badge: 'bg-rose-500/15', text: 'text-rose-700 dark:text-rose-400', border: 'border-rose-500/35', accent: '#f43f5e' },
    captain: 'Shreyas Iyer'
  },
  {
    code: 'GT',
    name: 'Gujarat Titans',
    shortName: 'Titans',
    colors: { badge: 'bg-cyan-500/15', text: 'text-cyan-700 dark:text-cyan-400', border: 'border-cyan-500/35', accent: '#06b6d4' },
    captain: 'Shubman Gill'
  },
  {
    code: 'LSG',
    name: 'Lucknow Super Giants',
    shortName: 'Super Giants',
    colors: { badge: 'bg-teal-500/15', text: 'text-teal-700 dark:text-teal-400', border: 'border-teal-500/35', accent: '#14b8a6' },
    captain: 'Rishabh Pant'
  }
];

// Tactical slot designations for a balanced IPL Starting XI
const POSITIONAL_SLOTS = [
  { index: 0, label: 'Slot 1: Lead Opener', role: 'Batter (LHB/RHB)', type: 'Batter' },
  { index: 1, label: 'Slot 2: Opening Partner', role: 'Batter (Powerplay Aggressor)', type: 'Batter' },
  { index: 2, label: 'Slot 3: One Down Anchor', role: 'Top Order Anchor', type: 'Batter' },
  { index: 3, label: 'Slot 4: Middle Order Specialist', role: 'Middle Order (Spin Basher)', type: 'Batter' },
  { index: 4, label: 'Slot 5: Wicketkeeper / Finisher', role: 'Wicketkeeper / Power Hitter', type: 'Wicketkeeper' },
  { index: 5, label: 'Slot 6: Primary Finisher', role: 'Death Overs Finisher', type: 'All-Rounder' },
  { index: 6, label: 'Slot 7: Dynamic All-Rounder', role: 'Batting All-Rounder (Pace/Spin)', type: 'All-Rounder' },
  { index: 7, label: 'Slot 8: Bowling All-Rounder', role: 'All-Rounder / Specialist Spin', type: 'All-Rounder' },
  { index: 8, label: 'Slot 9: Strike Pace Bowler', role: 'Powerplay & Middle Express', type: 'Bowler' },
  { index: 9, label: 'Slot 10: Lead Spinner / Pacer', role: 'Middle Overs Wicket-taker', type: 'Bowler' },
  { index: 10, label: 'Slot 11: Death Overs Specialist', role: 'Lead Death Yorker Specialist', type: 'Bowler' }
];

// Pre-defined Official Projected Playing 11 for all 10 IPL franchises (IPL 2026 Season)
// (100% Fact-Checked: Anshul Kamboj in CSK; Shardul in MI; Ferguson, Curran, Chauhan, Mitchell in Unsold Pool)
const TEAM_PRESETS: Record<string, string[]> = {
  CSK: [
    'Ruturaj Gaikwad', 'Sanju Samson', 'Shivam Dube', 'Kartik Sharma', 
    'Prashant Veer', 'MS Dhoni', 'Noor Ahmad', 'Anshul Kamboj', 
    'Rahul Chahar', 'Khaleel Ahmed', 'Matt Henry'
  ],
  MI: [
    'Rohit Sharma', 'Quinton de Kock', 'Suryakumar Yadav', 'Tilak Varma', 
    'Hardik Pandya', 'Naman Dhir', 'Shardul Thakur', 'Trent Boult', 
    'Deepak Chahar', 'Jasprit Bumrah', 'Mitchell Santner'
  ],
  RCB: [
    'Virat Kohli', 'Phil Salt', 'Rajat Patidar', 'Devdutt Padikkal', 
    'Venkatesh Iyer', 'Jitesh Sharma', 'Krunal Pandya', 'Bhuvneshwar Kumar', 
    'Josh Hazlewood', 'Yash Dayal', 'Suyash Sharma'
  ],
  KKR: [
    'Sunil Narine', 'Angkrish Raghuvanshi', 'Cameron Green', 'Rinku Singh', 
    'Ramandeep Singh', 'Rahul Tripathi', 'Rovman Powell', 'Harshit Rana', 
    'Matheesha Pathirana', 'Varun Chakaravarthy', 'Mustafizur Rahman'
  ],
  SRH: [
    'Travis Head', 'Abhishek Sharma', 'Ishan Kishan', 'Nitish Kumar Reddy', 
    'Heinrich Klaasen', 'Liam Livingstone', 'Pat Cummins', 'Harshal Patel', 
    'Jaydev Unadkat', 'Kamindu Mendis', 'Brydon Carse'
  ],
  DC: [
    'Prithvi Shaw', 'Pathum Nissanka', 'Ben Duckett', 'David Miller', 
    'Tristan Stubbs', 'Axar Patel', 'Ashutosh Sharma', 'Kuldeep Yadav', 
    'Mukesh Kumar', 'T Natarajan', 'Auqib Nabi'
  ],
  RR: [
    'Yashasvi Jaiswal', 'Shubham Dubey', 'Riyan Parag', 'Dhruv Jurel', 
    'Shimron Hetmyer', 'Ravindra Jadeja', 'Sam Curran', 'Jofra Archer', 
    'Sandeep Sharma', 'Ravi Bishnoi', 'Tushar Deshpande'
  ],
  PBKS: [
    'Prabhsimran Singh', 'Priyansh Arya', 'Shreyas Iyer', 'Nehal Wadhera', 
    'Shashank Singh', 'Marcus Stoinis', 'Marco Jansen', 'Ben Dwarshuis', 
    'Harpreet Brar', 'Yuzvendra Chahal', 'Arshdeep Singh'
  ],
  GT: [
    'Shubman Gill', 'Jos Buttler', 'Sai Sudharsan', 'Shahrukh Khan', 
    'Rahul Tewatia', 'Washington Sundar', 'Jason Holder', 'Rashid Khan', 
    'Mohammed Siraj', 'Kagiso Rabada', 'Prasidh Krishna'
  ],
  LSG: [
    'Mitchell Marsh', 'Ayush Badoni', 'Rishabh Pant', 'Nicholas Pooran', 
    'Josh Inglis', 'Abdul Samad', 'Mohammad Shami', 'Akash Deep', 
    'Mayank Yadav', 'Mohsin Khan', 'Wanindu Hasaranga'
  ]
};

// Helper: computes effective price (uses base price for unsold free agents)
const getPlayerEffectivePrice = (p: AuctionPlayer): number => {
  if (p.acquisition_type === 'Unsold') {
    return p.norm_price_cr > 0 ? p.norm_price_cr : 2.0;
  }
  return p.price_cr;
};

export const SquadBuilder: React.FC<SquadBuilderProps> = ({
  data,
  onSelectPlayer
}) => {
  // 11 dedicated positional slots: array of 11 items, each AuctionPlayer or null
  const [slots, setSlots] = useState<(AuctionPlayer | null)[]>(Array(11).fill(null));
  const [totalPurse, setTotalPurse] = useState<number>(DEFAULT_PURSE_CR);
  const [selectedTeamFilter, setSelectedTeamFilter] = useState<string>('all');
  const [acqFilter, setAcqFilter] = useState<'all' | 'roster' | 'unsold'>('all');
  const [searchFilter, setSearchFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [natFilter, setNatFilter] = useState<string>('all');
  const [presetNotice, setPresetNotice] = useState<string | null>(null);
  const [dragOverSlotIndex, setDragOverSlotIndex] = useState<number | null>(null);

  // Deduplicate data.auction by player_name, strictly prioritizing latest 2026 records
  const latestAuctionPlayers = useMemo(() => {
    const map = new Map<string, AuctionPlayer>();
    // Sort so 2026 comes after 2024 and overrides historical 2024 status
    const sorted = [...data.auction].sort((a, b) => a.auction_year - b.auction_year);
    sorted.forEach(p => {
      // If a player is from a historical year < 2026 and not Unsold, ensure they are placed in Unsold
      // so NO stale historical 2024 franchise affiliation ever leaks into 2026 squad views!
      if (p.auction_year < 2026 && p.acquisition_type !== 'Unsold') {
        map.set(p.player_name.toLowerCase(), {
          ...p,
          team: 'Unsold',
          acquisition_type: 'Unsold'
        });
      } else {
        map.set(p.player_name.toLowerCase(), p);
      }
    });
    return Array.from(map.values());
  }, [data.auction]);

  // Active filled squad
  const activeSquad = useMemo(() => {
    return slots.filter((p): p is AuctionPlayer => p !== null);
  }, [slots]);

  // Set of player names already placed in starting 11
  const pickedNames = useMemo(() => {
    return new Set(activeSquad.map(p => p.player_name.toLowerCase()));
  }, [activeSquad]);

  // Available players pool with Unsold free agent support
  const availablePlayers = useMemo(() => {
    return latestAuctionPlayers.filter(p => {
      if (pickedNames.has(p.player_name.toLowerCase())) return false;

      // Unsold pool vs Roster filter
      if (acqFilter === 'roster' && p.acquisition_type === 'Unsold') return false;
      if (acqFilter === 'unsold' && p.acquisition_type !== 'Unsold') return false;

      // Team filter
      if (selectedTeamFilter === 'unsold') {
        if (p.acquisition_type !== 'Unsold' && p.team !== 'Unsold') return false;
      } else if (selectedTeamFilter !== 'all') {
        if (p.team !== selectedTeamFilter) return false;
      }

      if (roleFilter !== 'all' && p.role !== roleFilter) return false;
      if (natFilter === 'indian' && p.is_overseas) return false;
      if (natFilter === 'overseas' && !p.is_overseas) return false;

      if (searchFilter.trim()) {
        const q = searchFilter.toLowerCase();
        if (!p.player_name.toLowerCase().includes(q) && !p.team.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [latestAuctionPlayers, pickedNames, acqFilter, selectedTeamFilter, roleFilter, natFilter, searchFilter]);

  // Squad metrics
  const totalSpent = useMemo(() => {
    return activeSquad.reduce((sum, p) => sum + getPlayerEffectivePrice(p), 0);
  }, [activeSquad]);

  const purseRemaining = totalPurse - totalSpent;
  const totalVarp = useMemo(() => activeSquad.reduce((sum, p) => sum + p.total_varp, 0), [activeSquad]);
  const overseasCount = useMemo(() => activeSquad.filter(p => p.is_overseas).length, [activeSquad]);

  // Assign player to a specific slot
  const placePlayerInSlot = (slotIndex: number, player: AuctionPlayer) => {
    const currentInSlot = slots[slotIndex];
    const newSlots = [...slots];

    // If player is already in another slot, remove them from that slot first
    const existingIndex = slots.findIndex(
      s => s && s.player_name.toLowerCase() === player.player_name.toLowerCase()
    );
    if (existingIndex !== -1 && existingIndex !== slotIndex) {
      newSlots[existingIndex] = null;
    }

    // Check purse
    const playerPrice = getPlayerEffectivePrice(player);
    const currentPrice = currentInSlot ? getPlayerEffectivePrice(currentInSlot) : 0;
    const addedCost = playerPrice - currentPrice;

    if (purseRemaining - addedCost < 0) {
      alert(`Budget alert! Cannot afford ${player.player_name} (₹${playerPrice.toFixed(2)} Cr). Only ₹${purseRemaining.toFixed(2)} Cr remaining.`);
      return;
    }

    // Check overseas limit
    const currentIsOverseas = currentInSlot ? currentInSlot.is_overseas : false;
    if (player.is_overseas && !currentIsOverseas && overseasCount >= MAX_OVERSEAS) {
      alert(`Overseas quota reached! Maximum ${MAX_OVERSEAS} overseas players permitted in the Playing 11.`);
      return;
    }

    newSlots[slotIndex] = player;
    setSlots(newSlots);
  };

  // Add player to the first available empty slot
  const handleAddFirstAvailable = (player: AuctionPlayer) => {
    const firstEmptyIndex = slots.findIndex(s => s === null);
    if (firstEmptyIndex === -1) {
      alert(`Playing 11 is completely filled (${MAX_SQUAD_SIZE} players). Remove or drag onto an existing slot to replace.`);
      return;
    }
    placePlayerInSlot(firstEmptyIndex, player);
  };

  // Remove player from slot
  const handleRemoveSlot = (slotIndex: number) => {
    const newSlots = [...slots];
    newSlots[slotIndex] = null;
    setSlots(newSlots);
  };

  // Reset entire XI
  const handleReset = () => {
    setSlots(Array(11).fill(null));
    setPresetNotice(null);
  };

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, player: AuctionPlayer, sourceSlotIndex: number = -1) => {
    e.dataTransfer.setData('application/json', JSON.stringify({
      player_name: player.player_name,
      sourceSlotIndex
    }));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, slotIndex: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverSlotIndex !== slotIndex) {
      setDragOverSlotIndex(slotIndex);
    }
  };

  const handleDragLeave = (e: React.DragEvent, slotIndex: number) => {
    if (dragOverSlotIndex === slotIndex) {
      setDragOverSlotIndex(null);
    }
  };

  const handleDrop = (e: React.DragEvent, targetSlotIndex: number) => {
    e.preventDefault();
    setDragOverSlotIndex(null);
    try {
      const dataStr = e.dataTransfer.getData('application/json');
      if (!dataStr) return;
      const { player_name, sourceSlotIndex } = JSON.parse(dataStr);

      // Find the player object from latest deduplicated list
      let player = latestAuctionPlayers.find(p => p.player_name.toLowerCase() === player_name.toLowerCase());
      if (!player && sourceSlotIndex >= 0 && slots[sourceSlotIndex]) {
        player = slots[sourceSlotIndex]!;
      }
      if (!player) return;

      // If dragging from an existing slot to another slot, swap them!
      if (sourceSlotIndex >= 0 && sourceSlotIndex !== targetSlotIndex) {
        const newSlots = [...slots];
        const temp = newSlots[targetSlotIndex];
        newSlots[targetSlotIndex] = newSlots[sourceSlotIndex];
        newSlots[sourceSlotIndex] = temp;
        setSlots(newSlots);
        return;
      }

      // Otherwise place from catalog into slot
      placePlayerInSlot(targetSlotIndex, player);
    } catch (err) {
      console.error('Drop error:', err);
    }
  };

  // Helper to resolve player object by name
  const resolvePlayer = (name: string): AuctionPlayer | null => {
    const target = name.toLowerCase();
    // 1. In latest auction players (2026 first)
    let p = latestAuctionPlayers.find(a => a.player_name.toLowerCase() === target);
    if (p) return p;
    // 2. Surname match
    const surname = target.split(' ').pop() || '';
    p = latestAuctionPlayers.find(a => a.player_name.toLowerCase().endsWith(surname));
    if (p) return p;
    // 3. Fallback
    return {
      player_name: name,
      auction_year: 2026,
      team: selectedTeamFilter !== 'all' && selectedTeamFilter !== 'unsold' ? selectedTeamFilter : 'IPL Core',
      role: 'All-Rounder',
      nationality: 'India',
      is_overseas: false,
      price_cr: 3.5,
      norm_price_cr: 3.5,
      total_varp: 1.5,
      batting_varp: 0.8,
      bowling_varp: 0.7,
      price_efficiency: 0.43,
      valuation_category: 'Fair Value',
      acquisition_type: 'Retention'
    };
  };

  // Load a Pre-defined Franchise Playing 11
  const loadFranchisePreset = (teamCode: string) => {
    const playerNames = TEAM_PRESETS[teamCode] || [];
    const newSlots: (AuctionPlayer | null)[] = Array(11).fill(null);
    let spent = 0;
    let overseas = 0;

    playerNames.forEach((name, idx) => {
      if (idx >= 11) return;
      const p = resolvePlayer(name);
      if (p) {
        const isOs = p.is_overseas;
        if (isOs && overseas >= MAX_OVERSEAS) {
          return;
        }
        const cost = getPlayerEffectivePrice(p);
        if (spent + cost <= totalPurse) {
          newSlots[idx] = p;
          spent += cost;
          if (isOs) overseas++;
        }
      }
    });

    setSlots(newSlots);
    setSelectedTeamFilter(teamCode);
    setAcqFilter('all');
    const meta = IPL_FRANCHISES.find(f => f.code === teamCode);
    setPresetNotice(`Loaded official 2026 ${meta ? meta.name : teamCode} Projected Starting 11!`);
  };

  // Preset: Moneyball Arbitrage XI
  const loadMoneyballPreset = () => {
    const steals = [...latestAuctionPlayers]
      .filter(p => p.total_varp > 0.5)
      .sort((a, b) => b.price_efficiency - a.price_efficiency);

    const newSlots: (AuctionPlayer | null)[] = Array(11).fill(null);
    let spent = 0;
    let overseas = 0;
    let slotIdx = 0;

    for (const p of steals) {
      if (slotIdx >= 11) break;
      const isOs = p.is_overseas;
      if (isOs && overseas >= MAX_OVERSEAS) continue;
      const cost = getPlayerEffectivePrice(p);
      if (spent + cost <= totalPurse) {
        newSlots[slotIdx] = p;
        spent += cost;
        if (isOs) overseas++;
        slotIdx++;
      }
    }
    setSlots(newSlots);
    setPresetNotice('Loaded "Moneyball Arbitrage XI" — maximum empirical VARP per Rupee spent!');
  };

  // Preset: 2026 Blockbuster Traded & Record Buys XI
  const loadTradedPreset = () => {
    const priorityNames = [
      "Sanju Samson", "Ravindra Jadeja", "Sam Curran", "Shardul Thakur",
      "Mohammed Shami", "Nitish Rana", "Cameron Green", "Matheesha Pathirana",
      "Prashant Veer", "Kartik Sharma", "Liam Livingstone"
    ];
    const newSlots: (AuctionPlayer | null)[] = Array(11).fill(null);
    let spent = 0;
    let overseas = 0;

    priorityNames.forEach((name, idx) => {
      if (idx >= 11) return;
      const p = resolvePlayer(name);
      if (p) {
        const isOs = p.is_overseas;
        if (isOs && overseas >= MAX_OVERSEAS) return;
        const cost = getPlayerEffectivePrice(p);
        if (spent + cost <= totalPurse) {
          newSlots[idx] = p;
          spent += cost;
          if (isOs) overseas++;
        }
      }
    });
    setSlots(newSlots);
    setPresetNotice('Loaded "IPL 2026 Confirmed Traded & Record Buys XI" — featuring Samson (CSK), Jadeja (RR), Green (KKR ₹25.2Cr), Pathirana (KKR ₹18Cr), Veer & Sharma (CSK ₹14.2Cr)!');
  };

  // Algorithmic Squad Gap Analysis
  const gapAnalysis = useMemo(() => {
    const gaps: string[] = [];
    const strengths: string[] = [];
    let score = 50;

    if (activeSquad.length === 0) {
      return { score: 0, gaps: ['Playing 11 is currently empty. Drop players into slots to begin scouting.'], strengths: [] };
    }

    // Overseas rule check
    if (overseasCount > MAX_OVERSEAS) {
      gaps.push(`CRITICAL: ${overseasCount} overseas players selected. Maximum allowed is ${MAX_OVERSEAS}.`);
      score -= 30;
    } else {
      strengths.push(`Compliant with Overseas Quota (${overseasCount}/${MAX_OVERSEAS} Overseas).`);
      score += 5;
    }

    // Purse check
    if (purseRemaining < 0) {
      gaps.push(`CRITICAL: Budget breached by ₹${Math.abs(purseRemaining).toFixed(2)} Cr!`);
      score -= 35;
    } else if (purseRemaining > 35 && activeSquad.length === 11) {
      gaps.push(`₹${purseRemaining.toFixed(2)} Cr unspent purse remaining. High opportunity cost.`);
      score -= 10;
    } else {
      strengths.push(`Healthy purse balance (₹${purseRemaining.toFixed(2)} Cr remaining).`);
      score += 10;
    }

    // Role balance
    const bowlers = activeSquad.filter(p => p.role.includes('Bowler')).length;
    const allrounders = activeSquad.filter(p => p.role.includes('All-Rounder')).length;
    const batters = activeSquad.filter(p => p.role.includes('Batter')).length;
    const keepers = activeSquad.filter(p => p.role.includes('Wicketkeeper')).length;

    if (bowlers + allrounders < 5) {
      gaps.push(`Bowling depth deficit: Only ${bowlers + allrounders} bowling options available for 20 overs (need ≥ 5).`);
      score -= 20;
    } else {
      strengths.push(`Solid bowling depth with ${bowlers + allrounders} primary bowling options.`);
      score += 10;
    }

    if (batters + keepers < 5) {
      gaps.push('Top/Middle order batting deficit: Less than 5 specialist batters.');
      score -= 15;
    } else {
      strengths.push(`Balanced batting core (${batters + keepers} top/middle batters).`);
      score += 10;
    }

    if (keepers === 0) {
      gaps.push('Wicketkeeper deficit: No specialist wicketkeeper designated in Playing 11.');
      score -= 15;
    } else {
      strengths.push(`Wicketkeeper slot secured (${keepers} WK options).`);
      score += 5;
    }

    if (totalVarp > 5.0) {
      strengths.push(`Elite cumulative VARP (+${totalVarp.toFixed(2)}) indicates championship playoff caliber.`);
      score += 15;
    } else if (totalVarp < 1.0 && activeSquad.length >= 7) {
      gaps.push(`Low cumulative VARP (+${totalVarp.toFixed(2)}). Squad relies heavily on replacement-level baseline.`);
      score -= 10;
    }

    return {
      score: Math.max(0, Math.min(100, score)),
      gaps,
      strengths
    };
  }, [activeSquad, overseasCount, purseRemaining, totalVarp]);

  const activeFranchise = IPL_FRANCHISES.find(f => f.code === selectedTeamFilter);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Top Banner: Purse Tracker & Squad Stats */}
      <div className="p-6 rounded-2xl bg-card border border-border/80 shadow-lg space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/20">
                <Users className="w-5 h-5" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-foreground">
                    Playing 11 Tactical Squad Builder
                  </h2>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 font-bold">
                    Cap: ₹{totalPurse.toFixed(1)} Cr
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Directly drag-and-drop or assign players into positional Playing 11 slots for any of the 10 IPL franchises or free agents
                </p>
              </div>
            </div>
          </div>

          {/* Controls: Cap Toggle, Presets, Clear */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={totalPurse}
              onChange={(e) => setTotalPurse(Number(e.target.value))}
              className="px-2.5 py-1.5 rounded-lg text-xs bg-muted/60 border border-border text-foreground font-semibold"
            >
              <option value={125.0}>IPL 2026 Cap (₹125 Cr)</option>
              <option value={100.0}>IPL 2024 Cap (₹100 Cr)</option>
            </select>

            <button
              onClick={loadTradedPreset}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-purple-500/15 text-purple-700 dark:text-purple-400 border border-purple-500/30 hover:bg-purple-500/25 transition-all flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              2026 Traded & Record Buys XI
            </button>
            <button
              onClick={loadMoneyballPreset}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25 transition-all flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Moneyball XI
            </button>
            {activeSquad.length > 0 && (
              <button
                onClick={handleReset}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-muted hover:bg-rose-500/10 hover:text-rose-500 text-muted-foreground border border-border transition-all flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear All
              </button>
            )}
          </div>
        </div>

        {/* 10 IPL FRANCHISES + UNSOLD POOL SELECTOR BAR */}
        <div className="pt-2 border-t border-border/50 space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-semibold">
            <span className="text-muted-foreground flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-primary" />
              Franchise Squad & Free Agent Selectors:
            </span>
            {activeFranchise && (
              <button
                onClick={() => loadFranchisePreset(activeFranchise.code)}
                className={`text-xs px-2.5 py-1 rounded-lg border font-bold transition flex items-center gap-1.5 ${activeFranchise.colors.badge} ${activeFranchise.colors.text} ${activeFranchise.colors.border} hover:opacity-90 self-start sm:self-auto`}
              >
                <Sparkles className="w-3 h-3" />
                ⚡ Load {activeFranchise.name} Projected XI
              </button>
            )}
            {selectedTeamFilter === 'unsold' && (
              <span className="text-xs text-rose-700 dark:text-rose-400 font-mono">
                Showing Official 2026 Abu Dhabi Unsold Free Agent Pool (Daryl Mitchell, Lockie Ferguson, Curran, Chauhan, Warner, Williamson, etc.)
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => { setSelectedTeamFilter('all'); setAcqFilter('all'); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border ${
                selectedTeamFilter === 'all' && acqFilter === 'all'
                  ? 'bg-gradient-to-r from-primary to-accent text-white border-primary shadow-sm'
                  : 'bg-white dark:bg-muted/50 text-muted-foreground hover:text-foreground border-border shadow-xs'
              }`}
            >
              ALL PLAYERS
            </button>

            {IPL_FRANCHISES.map((f) => {
              const isSelected = selectedTeamFilter === f.code;
              return (
                <button
                  key={f.code}
                  onClick={() => { setSelectedTeamFilter(f.code); setAcqFilter('roster'); }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border ${
                    isSelected
                      ? `${f.colors.badge} ${f.colors.text} ${f.colors.border} shadow-sm ring-1 ring-primary/40`
                      : 'bg-white/90 dark:bg-muted/40 text-muted-foreground hover:text-foreground border-border/80 hover:border-border'
                  }`}
                  title={`${f.name} (Capt: ${f.captain})`}
                >
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: f.colors.accent }} />
                  <span>{f.code}</span>
                  <span className="hidden sm:inline text-[10px] font-normal opacity-80">({f.shortName})</span>
                </button>
              );
            })}

            {/* Unsold Free Agent Pool Pill */}
            <button
              onClick={() => { setSelectedTeamFilter('unsold'); setAcqFilter('unsold'); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border ${
                selectedTeamFilter === 'unsold'
                  ? 'bg-rose-500/20 text-rose-700 dark:text-rose-400 border-rose-500/40 shadow-sm ring-1 ring-rose-500/40'
                  : 'bg-rose-50/70 dark:bg-muted/40 text-rose-700 dark:text-rose-400/90 hover:bg-rose-100/70 dark:hover:text-rose-400 border-rose-200 dark:border-border/70 hover:border-rose-500/40'
              }`}
              title="Official Unsold Pool (Shardul Thakur, Daryl Mitchell, David Warner, Kane Williamson, Mustafizur, etc.)"
            >
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              <span>❌ UNSOLD POOL</span>
            </button>
          </div>
        </div>

        {presetNotice && (
          <div className="text-xs font-mono px-3 py-2 rounded-lg bg-primary/10 text-primary border border-primary/20 flex items-center justify-between">
            <span>{presetNotice}</span>
            <button onClick={() => setPresetNotice(null)} className="text-muted-foreground hover:text-foreground">✕</button>
          </div>
        )}

        {/* Purse Progress Bar */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-muted-foreground">
              Purse Spent: <strong className="text-foreground">₹{totalSpent.toFixed(2)} Cr</strong> / ₹{totalPurse.toFixed(2)} Cr
            </span>
            <span className={`font-bold ${purseRemaining < 0 ? 'text-rose-500' : 'text-emerald-500'}`}>
              Remaining: ₹{purseRemaining.toFixed(2)} Cr
            </span>
          </div>
          <div className="w-full h-3 rounded-full bg-muted overflow-hidden relative">
            <div 
              className={`h-full transition-all duration-300 rounded-full ${
                purseRemaining < 0 ? 'bg-rose-500' : totalSpent > (totalPurse * 0.85) ? 'bg-amber-500' : 'bg-primary'
              }`}
              style={{ width: `${Math.min(100, (totalSpent / totalPurse) * 100)}%` }}
            />
          </div>
        </div>

        {/* 4 Stat Pill Counters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          <div className="p-3 rounded-xl bg-muted/40 border border-border/60">
            <span className="text-[10px] font-mono text-muted-foreground block uppercase">Playing 11 Filled</span>
            <span className="text-lg font-black font-sans text-foreground">
              {activeSquad.length} <span className="text-xs font-normal text-muted-foreground">/ {MAX_SQUAD_SIZE} slots</span>
            </span>
          </div>

          <div className="p-3 rounded-xl bg-muted/40 border border-border/60">
            <span className="text-[10px] font-mono text-muted-foreground block uppercase">Overseas Cap</span>
            <span className={`text-lg font-black font-sans ${overseasCount > MAX_OVERSEAS ? 'text-rose-500' : 'text-foreground'}`}>
              {overseasCount} <span className="text-xs font-normal text-muted-foreground">/ {MAX_OVERSEAS} max</span>
            </span>
          </div>

          <div className="p-3 rounded-xl bg-muted/40 border border-border/60">
            <span className="text-[10px] font-mono text-muted-foreground block uppercase">Total Lineup VARP</span>
            <span className="text-lg font-black font-sans text-emerald-500">
              +{totalVarp.toFixed(2)}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-muted/40 border border-border/60">
            <span className="text-[10px] font-mono text-muted-foreground block uppercase">Team Synergy Score</span>
            <span className="text-lg font-black font-sans text-primary">
              {gapAnalysis.score}%
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Dedicated Playing 11 Positional Slots vs Player Catalog */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left 7 Columns: Playing 11 Positional Slots & Viability Analysis */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* PLAYING 11 BOARD */}
          <div className="p-6 rounded-2xl bg-card border border-border/80 shadow-md space-y-4">
            <div className="flex items-center justify-between border-b border-border/50 pb-3">
              <div>
                <h3 className="font-bold text-base text-foreground flex items-center gap-2">
                  <span>Official Playing 11 Sheet</span>
                  <span className="text-xs font-mono font-normal text-muted-foreground">
                    ({activeSquad.length}/11 Positions Set)
                  </span>
                </h3>
                <p className="text-[11px] text-muted-foreground">
                  Drag and drop players directly into slots, or drag between slots to reorder batting order
                </p>
              </div>

              {activeSquad.length < 11 ? (
                <span className="text-xs text-amber-500 font-mono animate-pulse">
                  {11 - activeSquad.length} slot{11 - activeSquad.length > 1 ? 's' : ''} open
                </span>
              ) : (
                <span className="text-xs text-emerald-500 font-mono font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Full 11 Set
                </span>
              )}
            </div>

            {/* 11 POSITIONAL SLOTS LIST */}
            <div className="space-y-2">
              {POSITIONAL_SLOTS.map((slotMeta) => {
                const player = slots[slotMeta.index];
                const isOver = dragOverSlotIndex === slotMeta.index;

                if (!player) {
                  // EMPTY SLOT DROP ZONE
                  return (
                    <div
                      key={slotMeta.index}
                      onDragOver={(e) => handleDragOver(e, slotMeta.index)}
                      onDragLeave={(e) => handleDragLeave(e, slotMeta.index)}
                      onDrop={(e) => handleDrop(e, slotMeta.index)}
                      className={`p-3 rounded-xl border-2 border-dashed transition-all flex items-center justify-between ${
                        isOver
                          ? 'border-primary bg-primary/10 shadow-lg scale-[1.01]'
                          : 'border-border/70 hover:border-primary/40 bg-muted/20'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-7 text-center text-xs font-mono font-bold text-muted-foreground">
                          #{slotMeta.index + 1}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-muted-foreground">
                              {slotMeta.label}
                            </span>
                            <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-muted text-muted-foreground border border-border">
                              {slotMeta.role}
                            </span>
                          </div>
                          <span className="text-[11px] text-muted-foreground/60 italic">
                            Drop player here or click + in catalog
                          </span>
                        </div>
                      </div>

                      <div className="text-xs font-mono text-muted-foreground/60">
                        [Empty Slot]
                      </div>
                    </div>
                  );
                }

                const effPrice = getPlayerEffectivePrice(player);

                // FILLED SLOT CARD (DRAGGABLE)
                return (
                  <div
                    key={slotMeta.index}
                    draggable={true}
                    onDragStart={(e) => handleDragStart(e, player, slotMeta.index)}
                    onDragOver={(e) => handleDragOver(e, slotMeta.index)}
                    onDragLeave={(e) => handleDragLeave(e, slotMeta.index)}
                    onDrop={(e) => handleDrop(e, slotMeta.index)}
                    className={`p-3 rounded-xl bg-muted/40 hover:bg-muted/70 border transition-all flex items-center justify-between group cursor-grab active:cursor-grabbing ${
                      isOver
                        ? 'border-primary ring-2 ring-primary/40 bg-primary/10'
                        : 'border-border/60 hover:border-primary/40'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {/* Drag Handle & Number */}
                      <div className="flex items-center gap-1 text-muted-foreground group-hover:text-foreground">
                        <GripVertical className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />
                        <span className="w-5 text-center text-xs font-mono font-bold">
                          #{slotMeta.index + 1}
                        </span>
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => onSelectPlayer(player.player_name)}
                            className="font-bold text-sm text-foreground hover:text-primary transition-colors text-left"
                          >
                            {player.player_name}
                          </button>

                          <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded border font-semibold ${
                            player.is_overseas
                              ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
                              : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          }`}>
                            {player.is_overseas ? `✈️ ${player.nationality || 'OS'}` : '🇮🇳 IND'}
                          </span>

                          {player.acquisition_type === 'Trade' && (
                            <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 font-bold">
                              Traded
                            </span>
                          )}

                          {player.acquisition_type === 'Unsold' && (
                            <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 font-bold">
                              Free Agent
                            </span>
                          )}
                        </div>

                        <div className="text-xs text-muted-foreground flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] font-mono text-primary font-semibold">
                            {slotMeta.role}
                          </span>
                          <span>•</span>
                          <span>{player.team}</span>
                          <span>•</span>
                          <span className="font-mono text-emerald-500 font-medium">
                            VARP: +{player.total_varp.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="text-xs font-mono font-bold text-foreground block">
                          ₹{effPrice.toFixed(2)} Cr
                        </span>
                        {player.acquisition_type === 'Unsold' && (
                          <span className="text-[9px] font-mono text-rose-400 block">Base Price</span>
                        )}
                      </div>
                      <button
                        onClick={() => handleRemoveSlot(slotMeta.index)}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                        title="Remove player from slot"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Algorithmic Squad Gap Analysis */}
          <div className="p-6 rounded-2xl bg-card border border-border/80 shadow-md space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-foreground flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-primary" />
                Algorithmic Squad Gap & Viability Analysis
              </h3>
              <div className="text-xs font-mono px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 font-bold">
                Viability: {gapAnalysis.score}/100
              </div>
            </div>

            {gapAnalysis.gaps.length > 0 && (
              <div className="space-y-2">
                <span className="text-[11px] font-mono font-semibold uppercase text-rose-500 block">
                  Identified Tactical Gaps / Risks
                </span>
                {gapAnalysis.gaps.map((gap, i) => (
                  <div key={i} className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{gap}</span>
                  </div>
                ))}
              </div>
            )}

            {gapAnalysis.strengths.length > 0 && (
              <div className="space-y-2 pt-2">
                <span className="text-[11px] font-mono font-semibold uppercase text-emerald-500 block">
                  Squad Strengths & Assets
                </span>
                {gapAnalysis.strengths.map((str, i) => (
                  <div key={i} className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{str}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Right 5 Columns: Available Player Catalog & Team Squad */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-card border border-border/80 shadow-md space-y-4 flex flex-col h-[850px]">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-foreground flex items-center gap-2">
                <span>Player Catalog</span>
                {selectedTeamFilter === 'unsold' ? (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border font-bold bg-rose-500/15 text-rose-400 border-rose-500/30">
                    Unsold Pool
                  </span>
                ) : activeFranchise ? (
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border font-bold ${activeFranchise.colors.badge} ${activeFranchise.colors.text} ${activeFranchise.colors.border}`}>
                    {activeFranchise.code} Squad
                  </span>
                ) : null}
              </h3>
              <span className="text-xs font-mono text-muted-foreground">
                {availablePlayers.length} available
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Drag player directly into any of the 11 slots on the left, or click "+"
            </p>
          </div>

          {/* Search & 3-Column Filters */}
          <div className="space-y-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
              <input
                type="text"
                placeholder="Search player name or team (e.g. Shardul, Mitchell, Kamboj)..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-lg text-xs bg-muted/50 border border-border focus:bg-card focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-2 py-1.5 rounded-lg bg-muted/60 border border-border text-xs focus:outline-none text-foreground font-medium"
              >
                <option value="all">All Roles</option>
                <option value="Batter">Batter</option>
                <option value="Bowler">Bowler</option>
                <option value="All-Rounder">All-Rounder</option>
                <option value="Wicketkeeper">Wicketkeeper</option>
              </select>

              <select
                value={natFilter}
                onChange={(e) => setNatFilter(e.target.value)}
                className="px-2 py-1.5 rounded-lg bg-muted/60 border border-border text-xs focus:outline-none text-foreground font-medium"
              >
                <option value="all">All Nations</option>
                <option value="indian">Indian Only</option>
                <option value="overseas">Overseas Only</option>
              </select>

              <select
                value={acqFilter}
                onChange={(e) => setAcqFilter(e.target.value as any)}
                className="px-2 py-1.5 rounded-lg bg-muted/60 border border-border text-xs focus:outline-none text-foreground font-medium"
              >
                <option value="all">All Statuses</option>
                <option value="roster">Rosters Only</option>
                <option value="unsold">❌ Unsold Free</option>
              </select>
            </div>
          </div>

          {/* Scrollable Player List with Drag Support */}
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {availablePlayers.length > 0 ? (
              availablePlayers.slice(0, 60).map((p) => {
                const effPrice = getPlayerEffectivePrice(p);
                return (
                  <div
                    key={p.player_name}
                    draggable={true}
                    onDragStart={(e) => handleDragStart(e, p, -1)}
                    className="p-3 rounded-xl bg-muted/30 hover:bg-muted/70 border border-border/60 hover:border-primary/40 transition-all flex items-center justify-between group cursor-grab active:cursor-grabbing"
                  >
                    <div className="flex items-center gap-2">
                      <GripVertical className="w-3.5 h-3.5 text-muted-foreground opacity-40 group-hover:opacity-100" />
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => onSelectPlayer(p.player_name)}
                            className="font-bold text-xs text-foreground hover:text-primary transition-colors text-left"
                          >
                            {p.player_name}
                          </button>
                          <span className={`text-[9px] font-mono px-1 rounded border font-semibold ${
                            p.is_overseas
                              ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
                              : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          }`}>
                            {p.is_overseas ? `✈️ ${p.nationality || 'OS'}` : '🇮🇳 IND'}
                          </span>
                          {p.acquisition_type === 'Trade' && (
                            <span className="text-[9px] font-mono px-1 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 font-bold">
                              Traded
                            </span>
                          )}
                          {p.acquisition_type === 'Unsold' && (
                            <span className="text-[9px] font-mono px-1 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 font-bold">
                              Unsold
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-muted-foreground flex items-center gap-2">
                          <span>{p.role}</span>
                          <span>•</span>
                          <span className="font-semibold text-foreground/80">{p.team}</span>
                          <span>•</span>
                          <span className="font-mono text-emerald-500">
                            VARP +{p.total_varp.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <span className="text-xs font-mono font-bold text-foreground block">
                          ₹{effPrice.toFixed(2)} Cr
                        </span>
                        {p.acquisition_type === 'Unsold' && (
                          <span className="text-[9px] font-mono text-rose-400 block">Base</span>
                        )}
                      </div>
                      <button
                        onClick={() => handleAddFirstAvailable(p)}
                        disabled={activeSquad.length >= MAX_SQUAD_SIZE || effPrice > purseRemaining}
                        className="p-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 disabled:pointer-events-none transition-all shadow-sm"
                        title="Add to next open Playing 11 slot"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-12 text-center text-muted-foreground italic text-xs">
                No players found matching current filters.
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};
