export type GameId = 'cyber-dice' | 'neon-blackjack' | 'higher-lower' | 'quantum-roulette';

export type MascotMood = 'happy' | 'bored' | 'missed_you' | 'annoyed';

export type TableStatus = 'AVAILABLE' | 'FULL' | 'IN PROGRESS';

export type TransactionType =
  | 'STARTING_BONUS'
  | 'GAME_ENTRY'
  | 'GAME_REWARD'
  | 'MISSION_REWARD'
  | 'ACHIEVEMENT_REWARD'
  | 'CHALLENGE_REWARD'
  | 'ADMIN_ADJUSTMENT';

export interface PlayerProfile {
  id: string;
  casinoId: string;
  fullName: string;
  username: string;
  email: string;
  department: string;
  passwordHash: string; // Demo-only local storage field
  avatarId: string;
  createdAt: string;
  startingBonusClaimed: boolean;
  ceoOutfitUnlocked: boolean;
  employeeOfTheMonth: boolean;
}

export interface WalletTransaction {
  id: string;
  playerId: string;
  type: TransactionType;
  amount: number; // positive or negative
  previousBalance: number;
  newBalance: number;
  reason: string;
  timestamp: string;
}

export interface GameRecord {
  id: string;
  playerId: string;
  gameId: GameId;
  gameName: string;
  wager: number;
  payout: number; // total returned to wallet
  netProfit: number;
  outcome: 'WIN' | 'LOSS' | 'PUSH';
  summary: string;
  timestamp: string;
}

export interface MissionDefinition {
  id: string;
  title: string;
  description: string;
  difficulty: 'Starter' | 'Tactical' | 'High Stakes';
  reward: number;
  target: number;
  type: 'distinct_games' | 'consecutive_wins' | 'all_games_once' | 'logic_challenge';
}

export interface MissionProgress {
  missionId: string;
  current: number;
  completed: boolean;
  claimed: boolean;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  reward: number;
  iconKey: 'first_win' | 'lucky_seven' | 'win_streak' | 'high_roller' | 'game_explorer' | 'employee_month';
}

export interface TableInfo {
  id: string;
  gameId: GameId;
  name: string;
  description: string;
  entryFee: number;
  currentPlayers: number;
  maxPlayers: number;
  status: TableStatus;
  imagePath: string;
  rules: string[];
}

export interface DemoCompetitor {
  id: string;
  casinoId: string;
  name: string;
  username: string;
  department: string;
  avatarId: string;
  chips: number;
  wins: number;
  gamesPlayed: number;
  previousRank: number;
  isDemo: true;
}

export interface DuelChallenge {
  id: string;
  challengerName: string;
  challengerCasinoId: string;
  opponentName: string;
  opponentCasinoId: string;
  gameId: GameId;
  wager: number;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'COMPLETED';
  winnerName?: string;
  summary?: string;
  timestamp: string;
  isSimulated: boolean;
}

export interface HireOrFireStats {
  wins: number;
  losses: number;
  bestScore: number;
  lastPlayedAt?: string;
}

export interface AdminConfig {
  startingChips: number;
  eventActive: boolean;
  championshipActive: boolean;
  championshipEndsAt: string;
  eventHeadline: string;
}

export interface HypeFeedItem {
  id: string;
  actor: string;
  action: string;
  timestamp: string;
  isSimulated: boolean;
}

export interface ChipFlyEvent {
  id: string;
  amount: number;
  direction: 'gain' | 'spend';
  label: string;
}
