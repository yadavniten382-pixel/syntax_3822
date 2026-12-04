import { supabase } from './supabaseClient';
import {
  AdminConfig,
  GameId,
  GameRecord,
  HireOrFireStats,
  MissionDefinition,
  PlayerProfile,
  TableInfo,
  TableStatus,
  TransactionType,
  WalletTransaction,
} from '../types/casino';
import { ASSETS } from '../data/seedData';

const IMAGE_BY_GAME: Record<GameId, string> = {
  'cyber-dice': ASSETS.cyberDice,
  'neon-blackjack': ASSETS.neonBlackjack,
  'higher-lower': ASSETS.higherLower,
  'quantum-roulette': ASSETS.quantumRoulette,
};

const RULES_BY_GAME: Record<GameId, string[]> = {
  'cyber-dice': [
    'Select your virtual chip wager (minimum 25 chips).',
    'Choose Low (sum 2-6, pays 2x), Exact (sum 7, pays 5x), or High (sum 8-12, pays 2x).',
    'Two 6-sided dice roll in 3D space. Matching your prediction credits chips immediately.',
  ],
  'neon-blackjack': [
    'Closest hand total to 21 without exceeding 21 wins.',
    'Face cards (J, Q, K) count as 10; Aces count as 11 or 1 automatically.',
    'Hit to draw another card or Stand to hold. Dealer must draw until reaching 17.',
    'Natural 21 on the first two cards pays 2.5x. Standard win pays 2x. Tie pushes wager back.',
  ],
  'higher-lower': [
    'A base card is revealed face-up (Ace is highest at 14, 2 is lowest).',
    'Predict whether the next card drawn will be Higher or Lower.',
    'Each correct guess increases your streak multiplier (+0.45x per step). Cash out anytime or risk it for higher gains.',
  ],
  'quantum-roulette': [
    'Choose a Color bet (Red or Black pays 2x, Green 0 pays 14x) or a Straight Number (0-36 pays 18x).',
    'Place your virtual chips and spin the wheel.',
  ],
};

export interface SupabaseLeaderboardRow {
  id: string;
  casino_id: string;
  full_name: string;
  username: string;
  department: string;
  avatar_id: string;
  virtual_balance: number;
  wins: number;
  games_played: number;
}

export const supabaseDataService = {
  async fetchPublicArena(): Promise<{
    tables: TableInfo[] | null;
    missions: MissionDefinition[] | null;
    adminConfig: AdminConfig | null;
    leaderboard: SupabaseLeaderboardRow[] | null;
    schemaError?: string;
  }> {
    if (!supabase) return { tables: null, missions: null, adminConfig: null, leaderboard: null };

    const [tablesRes, missionsRes, configRes, lbRes] = await Promise.all([
      supabase.from('casino_tables').select('*').order('id'),
      supabase.from('missions').select('*').eq('is_active', true),
      supabase.from('admin_config').select('*').eq('id', 1).maybeSingle(),
      supabase.from('leaderboard_view').select('*').order('virtual_balance', { ascending: false }).limit(50),
    ]);

    const possibleError = tablesRes.error || missionsRes.error || configRes.error || lbRes.error;

    const tables: TableInfo[] | null = tablesRes.data
      ? tablesRes.data.map((row) => ({
          id: row.id,
          gameId: row.game_id as GameId,
          name: row.name,
          description: row.description,
          entryFee: row.entry_fee,
          currentPlayers: row.current_players,
          maxPlayers: row.max_players,
          status: row.status as TableStatus,
          imagePath: IMAGE_BY_GAME[row.game_id as GameId] ?? ASSETS.cyberDice,
          rules: RULES_BY_GAME[row.game_id as GameId] ?? [],
        }))
      : null;

    const missions: MissionDefinition[] | null = missionsRes.data
      ? missionsRes.data.map((m) => ({
          id: m.id,
          title: m.title,
          description: m.description,
          difficulty: m.difficulty as MissionDefinition['difficulty'],
          reward: m.reward,
          target: m.target,
          type: m.mission_type as MissionDefinition['type'],
        }))
      : null;

    const adminConfig: AdminConfig | null = configRes.data
      ? {
          startingChips: configRes.data.starting_chips,
          eventActive: configRes.data.event_active,
          championshipActive: configRes.data.championship_active,
          championshipEndsAt: configRes.data.championship_ends_at,
          eventHeadline: configRes.data.event_headline,
        }
      : null;

    return {
      tables,
      missions,
      adminConfig,
      leaderboard: (lbRes.data as SupabaseLeaderboardRow[]) ?? null,
      schemaError: possibleError?.message,
    };
  },

  async ensureProfileAndFetchBundle(userId: string, fallbackMeta?: {
    email?: string;
    fullName?: string;
    username?: string;
    department?: string;
    avatarId?: string;
    casinoId?: string;
  }): Promise<{
    profile: PlayerProfile | null;
    balance: number;
    transactions: WalletTransaction[];
    gameRecords: GameRecord[];
    claimedMissionIds: string[];
    unlockedAchievementIds: string[];
    hireOrFire: HireOrFireStats;
    error?: string;
  }> {
    if (!supabase) {
      return {
        profile: null,
        balance: 0,
        transactions: [],
        gameRecords: [],
        claimedMissionIds: [],
        unlockedAchievementIds: [],
        hireOrFire: { wins: 0, losses: 0, bestScore: 0 },
      };
    }

    let { data: playerRow, error: playerErr } = await supabase
      .from('players')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (playerErr) {
      return {
        profile: null,
        balance: 0,
        transactions: [],
        gameRecords: [],
        claimedMissionIds: [],
        unlockedAchievementIds: [],
        hireOrFire: { wins: 0, losses: 0, bestScore: 0 },
        error: playerErr.message,
      };
    }

    if (!playerRow && fallbackMeta?.email) {
      const casinoId = fallbackMeta.casinoId || `CV-${Math.floor(1000 + Math.random() * 9000)}`;
      const username =
        fallbackMeta.username ||
        `${fallbackMeta.email.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '')}_${Math.floor(10 + Math.random() * 89)}`;

      const { data: inserted, error: insErr } = await supabase
        .from('players')
        .insert({
          id: userId,
          casino_id: casinoId,
          full_name: fallbackMeta.fullName || username,
          username,
          email: fallbackMeta.email,
          department: fallbackMeta.department || 'Computer Science',
          avatar_id: fallbackMeta.avatarId || 'ace-cyan',
          virtual_balance: 0,
          starting_bonus_claimed: false,
          is_admin: false,
        })
        .select('*')
        .single();

      if (insErr) {
        return {
          profile: null,
          balance: 0,
          transactions: [],
          gameRecords: [],
          claimedMissionIds: [],
          unlockedAchievementIds: [],
          hireOrFire: { wins: 0, losses: 0, bestScore: 0 },
          error: insErr.message,
        };
      }
      playerRow = inserted;
    }

    if (!playerRow) {
      return {
        profile: null,
        balance: 0,
        transactions: [],
        gameRecords: [],
        claimedMissionIds: [],
        unlockedAchievementIds: [],
        hireOrFire: { wins: 0, losses: 0, bestScore: 0 },
      };
    }

    if (!playerRow.starting_bonus_claimed) {
      const { data: newBal } = await supabase.rpc('grant_starting_bonus_once', {
        p_player_id: userId,
      });
      if (typeof newBal === 'number') {
        playerRow.virtual_balance = newBal;
        playerRow.starting_bonus_claimed = true;
      }
    }

    const [txRes, gamesRes, claimsRes, achRes, hofRes] = await Promise.all([
      supabase
        .from('wallet_transactions')
        .select('*')
        .eq('player_id', userId)
        .order('created_at', { ascending: false })
        .limit(100),
      supabase
        .from('game_records')
        .select('*')
        .eq('player_id', userId)
        .order('created_at', { ascending: false })
        .limit(100),
      supabase.from('player_mission_claims').select('mission_id').eq('player_id', userId),
      supabase.from('player_achievements').select('achievement_id').eq('player_id', userId),
      supabase.from('hire_or_fire_records').select('*').eq('player_id', userId).maybeSingle(),
    ]);

    const profile: PlayerProfile = {
      id: playerRow.id,
      casinoId: playerRow.casino_id,
      fullName: playerRow.full_name,
      username: playerRow.username,
      email: playerRow.email,
      department: playerRow.department,
      passwordHash: '',
      avatarId: playerRow.avatar_id,
      createdAt: playerRow.created_at,
      startingBonusClaimed: playerRow.starting_bonus_claimed,
      ceoOutfitUnlocked: playerRow.ceo_outfit_unlocked,
      employeeOfTheMonth: playerRow.employee_of_the_month,
    };

    const transactions: WalletTransaction[] = (txRes.data || []).map((t) => ({
      id: t.tx_code || t.id,
      playerId: t.player_id,
      type: t.type as TransactionType,
      amount: t.amount,
      previousBalance: t.previous_balance,
      newBalance: t.new_balance,
      reason: t.reason,
      timestamp: t.created_at,
    }));

    const gameRecords: GameRecord[] = (gamesRes.data || []).map((g) => ({
      id: g.id,
      playerId: g.player_id,
      gameId: g.game_id as GameId,
      gameName: g.game_name,
      wager: g.wager,
      payout: g.payout,
      netProfit: g.net_profit,
      outcome: g.outcome as GameRecord['outcome'],
      summary: g.summary,
      timestamp: g.created_at,
    }));

    const hireOrFire: HireOrFireStats = hofRes.data
      ? {
          wins: hofRes.data.wins,
          losses: hofRes.data.losses,
          bestScore: hofRes.data.best_score,
          lastPlayedAt: hofRes.data.last_played_at ?? undefined,
        }
      : { wins: 0, losses: 0, bestScore: 0 };

    return {
      profile,
      balance: playerRow.virtual_balance,
      transactions,
      gameRecords,
      claimedMissionIds: (claimsRes.data || []).map((c) => c.mission_id),
      unlockedAchievementIds: (achRes.data || []).map((a) => a.achievement_id),
      hireOrFire,
    };
  },

  async deductChips(amount: number, reason: string): Promise<{ ok: boolean; balance?: number; error?: string }> {
    if (!supabase) return { ok: false, error: 'Supabase not configured' };
    const { data, error } = await supabase.rpc('deduct_virtual_chips', {
      p_amount: Math.floor(amount),
      p_reason: reason,
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true, balance: typeof data === 'number' ? data : undefined };
  },

  async creditChips(
    amount: number,
    type: Exclude<TransactionType, 'STARTING_BONUS' | 'GAME_ENTRY'>,
    reason: string,
    uniqueClaimKey?: string
  ): Promise<{ ok: boolean; balance?: number; error?: string }> {
    if (!supabase) return { ok: false, error: 'Supabase not configured' };
    const { data, error } = await supabase.rpc('credit_virtual_chips', {
      p_amount: Math.floor(amount),
      p_type: type,
      p_reason: reason,
      p_unique_claim_key: uniqueClaimKey ?? null,
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true, balance: typeof data === 'number' ? data : undefined };
  },

  async insertGameRecord(
    playerId: string,
    record: Omit<GameRecord, 'id' | 'playerId' | 'timestamp'>
  ): Promise<void> {
    if (!supabase) return;
    await supabase.from('game_records').insert({
      player_id: playerId,
      game_id: record.gameId,
      game_name: record.gameName,
      wager: record.wager,
      payout: record.payout,
      net_profit: record.netProfit,
      outcome: record.outcome,
      summary: record.summary,
    });
  },

  async insertMissionClaim(playerId: string, missionId: string): Promise<void> {
    if (!supabase) return;
    await supabase.from('player_mission_claims').insert({
      player_id: playerId,
      mission_id: missionId,
    });
  },

  async insertAchievementUnlock(playerId: string, achievementId: string): Promise<void> {
    if (!supabase) return;
    await supabase
      .from('player_achievements')
      .upsert({ player_id: playerId, achievement_id: achievementId }, { onConflict: 'player_id,achievement_id' });
  },

  async recordHireOrFire(won: boolean, score: number): Promise<void> {
    if (!supabase) return;
    await supabase.rpc('record_hire_or_fire_result', {
      p_won: won,
      p_score: score,
    });
  },

  async recordBouncer(passed: boolean, lockedOut: boolean): Promise<void> {
    if (!supabase) return;
    await supabase.rpc('record_bouncer_event', {
      p_passed: passed,
      p_locked_out: lockedOut,
    });
  },
};
