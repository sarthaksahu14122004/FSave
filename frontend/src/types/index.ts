export interface SituationPlayer {
  situation_id: string;
  situation_name: string;
  situation_type: 'bowling' | 'batting';
  player: string;
  cricsheet_name?: string;
  nationality: string;
  is_overseas: boolean;
  attempts: number;
  successes: number;
  raw_pct: number;
  shrunk_pct: number;
  wilson_ci_lower: number;
  wilson_ci_upper: number;
  travel_gap: number | null;
  team_win_pct: number;
  is_ranked: boolean;
}

export interface AuctionPlayer {
  player_name: string;
  auction_year: number;
  team: string;
  role: string;
  nationality: string;
  is_overseas: boolean;
  price_cr: number;
  norm_price_cr: number;
  total_varp: number;
  batting_varp: number;
  bowling_varp: number;
  price_efficiency: number;
  valuation_category: 'Undervalued (Steal)' | 'Elite Blue Chip' | 'Fair Value' | 'Overpriced (Avoid)';
  acquisition_type?: 'Trade' | 'Retention' | 'Auction Buy' | 'Unsold' | 'Released';
  trade_notes?: string;
}

export interface TopVarpPlayer {
  player: string;
  cricsheet_name?: string;
  nationality?: string;
  is_overseas?: boolean;
  batting_varp: number;
  bowling_varp: number;
  total_varp: number;
  balls_faced: number;
  balls_bowled: number;
  runs_scored: number;
  wickets_taken: number;
}

export interface SituationBaseline {
  situation_id: string;
  total_attempts: number;
  total_successes: number;
  global_baseline_pct: number;
  sub_baseline_pct: number;
  outside_baseline_pct: number;
}

export interface AppData {
  situations: Record<string, SituationPlayer[]>;
  baselines: SituationBaseline[];
  auction: AuctionPlayer[];
  top_varp_players: TopVarpPlayer[];
}
