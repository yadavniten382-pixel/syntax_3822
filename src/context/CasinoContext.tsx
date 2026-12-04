import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ACHIEVEMENTS,
  DEFAULT_ADMIN_CONFIG,
  DEMO_COMPETITORS,
  INITIAL_DUELS,
  INITIAL_HYPE_FEED,
  INITIAL_MISSIONS,
  INITIAL_TABLES,
} from '../data/seedData';
import { storageService, STORAGE_KEYS } from '../services/storageService';
import { isSupabaseConfigured, supabase } from '../services/supabaseClient';
import { supabaseDataService, SupabaseLeaderboardRow } from '../services/supabaseDataService';
import { walletService } from '../services/walletService';
import {
  AdminConfig,
  ChipFlyEvent,
  DuelChallenge,
  GameId,
  GameRecord,
  HireOrFireStats,
  HypeFeedItem,
  MascotMood,
  MissionDefinition,
  MissionProgress,
  PlayerProfile,
  TableInfo,
  TableStatus,
  TransactionType,
  WalletTransaction,
} from '../types/casino';

declare global {
  interface Window {
    triggerMascotMood?: (mood: MascotMood, customMessage?: string) => void;
  }
}

interface RegisterInput {
  fullName: string;
  username: string;
  email: string;
  department: string;
  password: string;
  avatarId: string;
}

interface AuthResult {
  ok: boolean;
  error?: string;
  notice?: string;
}

interface CasinoContextValue {
  players: PlayerProfile[];
  currentPlayer: PlayerProfile | null;
  balance: number;
  transactions: WalletTransaction[];
  allTransactions: WalletTransaction[];
  gameRecords: GameRecord[];
  missions: MissionDefinition[];
  missionProgressList: MissionProgress[];
  unlockedAchievements: string[];
  completedLogicChallenges: string[];
  tables: TableInfo[];
  joinedTableId: string | null;
  duels: DuelChallenge[];
  hypeFeed: HypeFeedItem[];
  adminConfig: AdminConfig;
  hireOrFireStats: HireOrFireStats;
  currentWinStreak: number;
  bestWinStreak: number;
  mascotMood: MascotMood;
  mascotMessage: string;
  inactivitySecondsLeft: number;
  chipFlyEvents: ChipFlyEvent[];
  storageMode: 'supabase' | 'local';
  isLiveSupabaseSession: boolean;
  supabaseSchemaWarning: string | null;
  registerPlayer: (input: RegisterInput) => Promise<AuthResult>;
  loginPlayer: (identifier: string, password: string) => Promise<AuthResult>;
  loginDemoPlayer: () => void;
  logoutPlayer: () => Promise<void>;
  deductWallet: (amount: number, reason: string, opKey?: string) => { ok: boolean; error?: string };
  creditWallet: (
    amount: number,
    type: Exclude<TransactionType, 'STARTING_BONUS' | 'GAME_ENTRY'>,
    reason: string,
    uniqueClaimId?: string
  ) => { ok: boolean; error?: string };
  recordGameOutcome: (record: Omit<GameRecord, 'id' | 'playerId' | 'timestamp'>) => void;
  claimMission: (missionId: string) => { ok: boolean; error?: string };
  completeLogicChallenge: (challengeId: string, reward: number, title: string) => { ok: boolean; error?: string };
  joinTable: (tableId: string) => { ok: boolean; error?: string };
  leaveTable: (tableId: string) => void;
  createDuel: (opponentName: string, opponentCasinoId: string, gameId: GameId, wager: number) => { ok: boolean; error?: string };
  respondToDuel: (duelId: string, accept: boolean) => void;
  resolveDuelMatch: (duelId: string) => void;
  recordHireOrFireResult: (won: boolean, score: number) => void;
  triggerMascotMood: (mood: MascotMood, customMessage?: string) => void;
  resetInactivityTimer: () => void;
  updateAdminConfig: (partial: Partial<AdminConfig>) => void;
  updateTableStatus: (tableId: string, status: TableStatus, occupancy?: number) => void;
  addCustomMission: (mission: Omit<MissionDefinition, 'id'>) => void;
  adminAdjustPlayerChips: (playerId: string, delta: number, reason: string) => void;
  leaderboardEntries: Array<{
    id: string;
    casinoId: string;
    name: string;
    username: string;
    department: string;
    avatarId: string;
    chips: number;
    wins: number;
    gamesPlayed: number;
    isCurrentUser: boolean;
    isDemo: boolean;
    rankChange: number;
  }>;
  currentPlayerRank: number;
  bouncerCleared: boolean;
  unlockBouncer: () => void;
  lockBouncer: () => void;
}

const CasinoContext = createContext<CasinoContextValue | undefined>(undefined);

const MOOD_MESSAGES: Record<MascotMood, string[]> = {
  happy: [
    'Welcome to the arena! Pick a table and stack those virtual chips.',
    'All systems sharp. Ready for Blackjack, Dice, or a Bountiful Streak!',
  ],
  bored: [
    'Hello? Did the roulette ball roll away? Give me some action!',
    '15 seconds of silence... even Mr. Ledger moves faster than that!',
  ],
  missed_you: [
    'Welcome back! I watched the tables while you checked another tab.',
    'Missed you! Ready to reclaim the podium?',
  ],
  annoyed: [
    'Hey! Quit chasing that Runaway Button and focus on the chips!',
    'Ugh, that rogue button again?! My circuits are overheating!',
  ],
};

function generateCasinoId(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `CV-${num}`;
}

export const CasinoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [players, setPlayers] = useState<PlayerProfile[]>(() =>
    storageService.get<PlayerProfile[]>(STORAGE_KEYS.PLAYERS, [])
  );
  const [activePlayerId, setActivePlayerId] = useState<string | null>(() =>
    storageService.get<string | null>(STORAGE_KEYS.ACTIVE_PLAYER_ID, null)
  );
  const [balanceTick, setBalanceTick] = useState(0);
  const [gameRecords, setGameRecords] = useState<GameRecord[]>(() =>
    storageService.get<GameRecord[]>(STORAGE_KEYS.GAME_RECORDS, [])
  );
  const [claimedMissionsMap, setClaimedMissionsMap] = useState<Record<string, string[]>>(() =>
    storageService.get<Record<string, string[]>>(STORAGE_KEYS.CLAIMED_MISSIONS, {})
  );
  const [unlockedAchievementsMap, setUnlockedAchievementsMap] = useState<Record<string, string[]>>(() =>
    storageService.get<Record<string, string[]>>(STORAGE_KEYS.UNLOCKED_ACHIEVEMENTS, {})
  );
  const [logicDoneMap, setLogicDoneMap] = useState<Record<string, string[]>>(() =>
    storageService.get<Record<string, string[]>>(STORAGE_KEYS.LOGIC_CHALLENGES_DONE, {})
  );
  const [customMissions, setCustomMissions] = useState<MissionDefinition[]>(() =>
    storageService.get<MissionDefinition[]>(STORAGE_KEYS.CUSTOM_MISSIONS, [])
  );
  const [tables, setTables] = useState<TableInfo[]>(() =>
    storageService.get<TableInfo[]>(STORAGE_KEYS.TABLE_OCCUPANCY, INITIAL_TABLES)
  );
  const [joinedTableId, setJoinedTableId] = useState<string | null>(() =>
    storageService.get<string | null>(STORAGE_KEYS.JOINED_TABLE, null)
  );
  const [duels, setDuels] = useState<DuelChallenge[]>(() =>
    storageService.get<DuelChallenge[]>(STORAGE_KEYS.DUELS, INITIAL_DUELS)
  );
  const [hypeFeed, setHypeFeed] = useState<HypeFeedItem[]>(INITIAL_HYPE_FEED);
  const [adminConfig, setAdminConfig] = useState<AdminConfig>(() =>
    storageService.get<AdminConfig>(STORAGE_KEYS.ADMIN_CONFIG, DEFAULT_ADMIN_CONFIG)
  );
  const [hireOrFireMap, setHireOrFireMap] = useState<Record<string, HireOrFireStats>>(() =>
    storageService.get<Record<string, HireOrFireStats>>(STORAGE_KEYS.HIRE_OR_FIRE, {})
  );
  const [chipFlyEvents, setChipFlyEvents] = useState<ChipFlyEvent[]>([]);

  // Live Supabase state overlays
  const [sbPlayer, setSbPlayer] = useState<PlayerProfile | null>(null);
  const [sbBalance, setSbBalance] = useState<number>(0);
  const [sbTransactions, setSbTransactions] = useState<WalletTransaction[]>([]);
  const [sbGameRecords, setSbGameRecords] = useState<GameRecord[]>([]);
  const [sbClaimedMissions, setSbClaimedMissions] = useState<string[]>([]);
  const [sbUnlockedAchievements, setSbUnlockedAchievements] = useState<string[]>([]);
  const [sbHireOrFire, setSbHireOrFire] = useState<HireOrFireStats>({ wins: 0, losses: 0, bestScore: 0 });
  const [sbMissions, setSbMissions] = useState<MissionDefinition[] | null>(null);
  const [sbLeaderboard, setSbLeaderboard] = useState<SupabaseLeaderboardRow[] | null>(null);
  const [supabaseSchemaWarning, setSupabaseSchemaWarning] = useState<string | null>(null);

  // Mascot Mood & Bouncer State
  const [mascotMood, setMascotMood] = useState<MascotMood>('happy');
  const [mascotMessage, setMascotMessage] = useState<string>(MOOD_MESSAGES.happy[0]);
  const [inactivitySecondsLeft, setInactivitySecondsLeft] = useState<number>(15);
  const [bouncerCleared, setBouncerCleared] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('casinoverse_bouncer_cleared') === 'true';
    } catch {
      return false;
    }
  });
  const inactivityTimerRef = useRef<number | null>(null);
  const countdownIntervalRef = useRef<number | null>(null);
  const lastActivityRef = useRef<number>(Date.now());

  const isLiveSupabaseSession = Boolean(isSupabaseConfigured && sbPlayer);
  const storageMode: 'supabase' | 'local' = isSupabaseConfigured ? 'supabase' : 'local';

  const refreshPublicSupabase = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    const res = await supabaseDataService.fetchPublicArena();
    if (res.schemaError) {
      setSupabaseSchemaWarning(res.schemaError);
    } else {
      setSupabaseSchemaWarning(null);
    }
    if (res.tables && res.tables.length > 0) setTables(res.tables);
    if (res.missions && res.missions.length > 0) setSbMissions(res.missions);
    if (res.adminConfig) setAdminConfig(res.adminConfig);
    if (res.leaderboard) setSbLeaderboard(res.leaderboard);
  }, []);

  const hydrateSupabaseUser = useCallback(
    async (
      userId: string,
      meta?: {
        email?: string;
        fullName?: string;
        username?: string;
        department?: string;
        avatarId?: string;
        casinoId?: string;
      }
    ) => {
      const bundle = await supabaseDataService.ensureProfileAndFetchBundle(userId, meta);
      if (bundle.error) {
        setSupabaseSchemaWarning(bundle.error);
        return null;
      }
      if (bundle.profile) {
        setSbPlayer(bundle.profile);
        setSbBalance(bundle.balance);
        setSbTransactions(bundle.transactions);
        setSbGameRecords(bundle.gameRecords);
        setSbClaimedMissions(bundle.claimedMissionIds);
        setSbUnlockedAchievements(bundle.unlockedAchievementIds);
        setSbHireOrFire(bundle.hireOrFire);
        await refreshPublicSupabase();
      }
      return bundle.profile;
    },
    [refreshPublicSupabase]
  );

  // Initialize Supabase public data & auth listener
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    refreshPublicSupabase();

    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user;
      if (user) {
        const md = (user.user_metadata || {}) as Record<string, string>;
        hydrateSupabaseUser(user.id, {
          email: user.email,
          fullName: md.full_name,
          username: md.username,
          department: md.department,
          avatarId: md.avatar_id,
          casinoId: md.casino_id,
        });
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user;
      if (user) {
        const md = (user.user_metadata || {}) as Record<string, string>;
        hydrateSupabaseUser(user.id, {
          email: user.email,
          fullName: md.full_name,
          username: md.username,
          department: md.department,
          avatarId: md.avatar_id,
          casinoId: md.casino_id,
        });
      } else {
        setSbPlayer(null);
        setSbBalance(0);
        setSbTransactions([]);
        setSbGameRecords([]);
        setSbClaimedMissions([]);
        setSbUnlockedAchievements([]);
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, [refreshPublicSupabase, hydrateSupabaseUser]);

  const localPlayer = useMemo(
    () => players.find((p) => p.id === activePlayerId) ?? null,
    [players, activePlayerId]
  );

  const currentPlayer = sbPlayer ?? localPlayer;

  const balance = useMemo(() => {
    if (sbPlayer) return sbBalance;
    void balanceTick;
    return localPlayer ? walletService.getBalance(localPlayer.id) : 0;
  }, [sbPlayer, sbBalance, localPlayer, balanceTick]);

  const transactions = useMemo(() => {
    if (sbPlayer) return sbTransactions;
    void balanceTick;
    return localPlayer ? walletService.getTransactions(localPlayer.id) : [];
  }, [sbPlayer, sbTransactions, localPlayer, balanceTick]);

  const allTransactions = useMemo(() => {
    if (sbPlayer) return sbTransactions;
    void balanceTick;
    return walletService.getAllTransactions();
  }, [sbPlayer, sbTransactions, balanceTick]);

  const playerRecords = useMemo(() => {
    if (sbPlayer) return sbGameRecords;
    return localPlayer
      ? gameRecords
          .filter((r) => r.playerId === localPlayer.id)
          .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      : [];
  }, [sbPlayer, sbGameRecords, gameRecords, localPlayer]);

  const missions = useMemo(
    () => [...(sbMissions ?? INITIAL_MISSIONS), ...customMissions],
    [sbMissions, customMissions]
  );

  const claimedMissions = useMemo(() => {
    if (sbPlayer) return sbClaimedMissions;
    return localPlayer ? claimedMissionsMap[localPlayer.id] ?? [] : [];
  }, [sbPlayer, sbClaimedMissions, claimedMissionsMap, localPlayer]);

  const unlockedAchievements = useMemo(() => {
    if (sbPlayer) return sbUnlockedAchievements;
    return localPlayer ? unlockedAchievementsMap[localPlayer.id] ?? [] : [];
  }, [sbPlayer, sbUnlockedAchievements, unlockedAchievementsMap, localPlayer]);

  const completedLogicChallenges = useMemo(
    () => (currentPlayer ? logicDoneMap[currentPlayer.id] ?? [] : []),
    [logicDoneMap, currentPlayer]
  );

  const hireOrFireStats: HireOrFireStats = useMemo(() => {
    if (sbPlayer) return sbHireOrFire;
    if (!localPlayer) return { wins: 0, losses: 0, bestScore: 0 };
    return hireOrFireMap[localPlayer.id] ?? { wins: 0, losses: 0, bestScore: 0 };
  }, [sbPlayer, sbHireOrFire, hireOrFireMap, localPlayer]);

  const unlockBouncer = useCallback(() => {
    try {
      sessionStorage.setItem('casinoverse_bouncer_cleared', 'true');
    } catch {
      // ignore
    }
    setBouncerCleared(true);
    setMascotMood('happy');
    setMascotMessage('Security cleared! Welcome inside CASINOVERSE.');
    if (sbPlayer) {
      supabaseDataService.recordBouncer(true, false).catch(() => {});
    }
  }, [sbPlayer]);

  const lockBouncer = useCallback(() => {
    try {
      sessionStorage.removeItem('casinoverse_bouncer_cleared');
    } catch {
      // ignore
    }
    setBouncerCleared(false);
  }, []);

  // Compute streaks from playerRecords (newest first)
  const { currentWinStreak, bestWinStreak } = useMemo(() => {
    const chronological = [...playerRecords].reverse();
    let current = 0;
    let best = 0;
    for (const rec of chronological) {
      if (rec.outcome === 'WIN') {
        current += 1;
        if (current > best) best = current;
      } else if (rec.outcome === 'LOSS') {
        current = 0;
      }
    }
    return { currentWinStreak: current, bestWinStreak: best };
  }, [playerRecords]);

  // Compute mission progress
  const missionProgressList: MissionProgress[] = useMemo(() => {
    const distinctGames = new Set(playerRecords.map((r) => r.gameId)).size;
    const logicCount = completedLogicChallenges.length;

    return missions.map((m) => {
      let current = 0;
      if (m.type === 'distinct_games' || m.type === 'all_games_once') {
        current = Math.min(m.target, distinctGames);
      } else if (m.type === 'consecutive_wins') {
        current = Math.min(m.target, bestWinStreak);
      } else if (m.type === 'logic_challenge') {
        current = Math.min(m.target, logicCount);
      }
      const completed = current >= m.target;
      const claimed = claimedMissions.includes(m.id);
      return { missionId: m.id, current, completed, claimed };
    });
  }, [missions, playerRecords, bestWinStreak, completedLogicChallenges, claimedMissions]);

  const emitChipFly = useCallback((amount: number, direction: 'gain' | 'spend', label: string) => {
    const evt: ChipFlyEvent = {
      id: `fly-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      amount,
      direction,
      label,
    };
    setChipFlyEvents((prev) => [...prev, evt]);
    setTimeout(() => {
      setChipFlyEvents((prev) => prev.filter((item) => item.id !== evt.id));
    }, 1700);
  }, []);

  const triggerMascotMood = useCallback((mood: MascotMood, customMessage?: string) => {
    const options = MOOD_MESSAGES[mood];
    const msg = customMessage || options[Math.floor(Math.random() * options.length)];
    setMascotMood(mood);
    setMascotMessage(msg);
  }, []);

  const resetInactivityTimer = useCallback(() => {
    lastActivityRef.current = Date.now();
    setInactivitySecondsLeft(15);
    setMascotMood((prev) => {
      if (prev === 'bored') {
        setMascotMessage('Back in action! Let us make a sharp play.');
        return 'happy';
      }
      return prev;
    });
    if (inactivityTimerRef.current) {
      window.clearTimeout(inactivityTimerRef.current);
    }
    inactivityTimerRef.current = window.setTimeout(() => {
      triggerMascotMood('bored');
    }, 15000);
  }, [triggerMascotMood]);

  // Global Mood Swings listeners
  useEffect(() => {
    window.triggerMascotMood = triggerMascotMood;

    const handleActivity = () => {
      const now = Date.now();
      if (now - lastActivityRef.current > 400) {
        resetInactivityTimer();
      }
    };

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        triggerMascotMood('missed_you');
        lastActivityRef.current = Date.now();
        setInactivitySecondsLeft(15);
      }
    };

    const handleRunawayEvent = (e: Event) => {
      const custom = e as CustomEvent<{ message?: string }>;
      triggerMascotMood('annoyed', custom.detail?.message);
    };

    resetInactivityTimer();
    countdownIntervalRef.current = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - lastActivityRef.current) / 1000);
      setInactivitySecondsLeft(Math.max(0, 15 - elapsed));
    }, 1000);

    window.addEventListener('mousemove', handleActivity, { passive: true });
    window.addEventListener('keydown', handleActivity, { passive: true });
    window.addEventListener('scroll', handleActivity, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('casinoverse:runaway-button', handleRunawayEvent);

    return () => {
      if (inactivityTimerRef.current) window.clearTimeout(inactivityTimerRef.current);
      if (countdownIntervalRef.current) window.clearInterval(countdownIntervalRef.current);
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      window.removeEventListener('scroll', handleActivity);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('casinoverse:runaway-button', handleRunawayEvent);
      delete window.triggerMascotMood;
    };
  }, [resetInactivityTimer, triggerMascotMood]);

  const unlockAchievement = useCallback(
    (playerId: string, achId: string) => {
      const ach = ACHIEVEMENTS.find((a) => a.id === achId);
      if (!ach) return;

      if (sbPlayer && sbPlayer.id === playerId) {
        if (sbUnlockedAchievements.includes(achId)) return;
        setSbUnlockedAchievements((prev) => [...prev, achId]);
        setSbBalance((b) => b + ach.reward);
        emitChipFly(ach.reward, 'gain', ach.title);
        supabaseDataService.insertAchievementUnlock(playerId, achId).catch(() => {});
        supabaseDataService
          .creditChips(ach.reward, 'ACHIEVEMENT_REWARD', `Achievement Unlocked: ${ach.title}`, `ACH-${achId}`)
          .then((res) => {
            if (typeof res.balance === 'number') setSbBalance(res.balance);
          })
          .catch(() => {});
        return;
      }

      setUnlockedAchievementsMap((prev) => {
        const current = prev[playerId] ?? [];
        if (current.includes(achId)) return prev;
        const updated = { ...prev, [playerId]: [...current, achId] };
        storageService.set(STORAGE_KEYS.UNLOCKED_ACHIEVEMENTS, updated);

        const res = walletService.creditChips(
          playerId,
          ach.reward,
          'ACHIEVEMENT_REWARD',
          `Achievement Unlocked: ${ach.title}`,
          `ACH-${achId}`
        );
        if (res.success) {
          setBalanceTick((t) => t + 1);
          emitChipFly(ach.reward, 'gain', `${ach.title}`);
        }
        return updated;
      });
    },
    [sbPlayer, sbUnlockedAchievements, emitChipFly]
  );

  // Sync achievements automatically
  useEffect(() => {
    if (!currentPlayer) return;
    const pid = currentPlayer.id;
    const currentUnlocked = sbPlayer ? sbUnlockedAchievements : unlockedAchievementsMap[pid] ?? [];

    const hasWin = playerRecords.some((r) => r.outcome === 'WIN');
    const hasSeven = playerRecords.some((r) => r.gameId === 'cyber-dice' && r.summary.includes('= 7'));
    const distinctGames = new Set(playerRecords.map((r) => r.gameId)).size;

    if (hasWin && !currentUnlocked.includes('ach-first-win')) unlockAchievement(pid, 'ach-first-win');
    if (hasSeven && !currentUnlocked.includes('ach-lucky-seven')) unlockAchievement(pid, 'ach-lucky-seven');
    if (bestWinStreak >= 3 && !currentUnlocked.includes('ach-winning-streak'))
      unlockAchievement(pid, 'ach-winning-streak');
    if (balance >= 2500 && !currentUnlocked.includes('ach-high-roller')) unlockAchievement(pid, 'ach-high-roller');
    if (distinctGames >= 4 && !currentUnlocked.includes('ach-game-explorer'))
      unlockAchievement(pid, 'ach-game-explorer');
    if (currentPlayer.employeeOfTheMonth && !currentUnlocked.includes('ach-employee-month'))
      unlockAchievement(pid, 'ach-employee-month');
  }, [
    currentPlayer,
    sbPlayer,
    sbUnlockedAchievements,
    playerRecords,
    bestWinStreak,
    balance,
    unlockedAchievementsMap,
    unlockAchievement,
  ]);

  const registerPlayer = useCallback(
    async (input: RegisterInput): Promise<AuthResult> => {
      const trimmedUser = input.username.trim();
      const trimmedEmail = input.email.trim().toLowerCase();
      if (
        !input.fullName.trim() ||
        !trimmedUser ||
        !trimmedEmail ||
        !input.department.trim() ||
        input.password.length < 6
      ) {
        return { ok: false, error: 'Please complete all fields (password at least 6 characters).' };
      }

      if (isSupabaseConfigured && supabase) {
        const casinoId = generateCasinoId();
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password: input.password,
          options: {
            data: {
              full_name: input.fullName.trim(),
              username: trimmedUser,
              department: input.department.trim(),
              avatar_id: input.avatarId || 'ace-cyan',
              casino_id: casinoId,
            },
          },
        });

        if (error) {
          return { ok: false, error: error.message };
        }

        if (data.session && data.user) {
          const prof = await hydrateSupabaseUser(data.user.id, {
            email: trimmedEmail,
            fullName: input.fullName.trim(),
            username: trimmedUser,
            department: input.department.trim(),
            avatarId: input.avatarId || 'ace-cyan',
            casinoId,
          });
          if (!prof) {
            return {
              ok: false,
              error: 'Signed up, but database tables/policies need the latest supabase/schema.sql in Supabase SQL Editor.',
            };
          }
          emitChipFly(adminConfig.startingChips, 'gain', 'Welcome Bonus');
          triggerMascotMood('happy', `Welcome ${prof.fullName}! Your Supabase wallet is live.`);
          return { ok: true };
        }

        return {
          ok: true,
          notice:
            'Account created in Supabase Auth! Please confirm your email link (or disable Confirm Email in Supabase Auth Settings) and then sign in.',
        };
      }

      // Local fallback mode
      const duplicate = players.find(
        (p) => p.username.toLowerCase() === trimmedUser.toLowerCase() || p.email.toLowerCase() === trimmedEmail
      );
      if (duplicate) {
        return { ok: false, error: 'Username or email is already registered in this browser.' };
      }

      const newPlayer: PlayerProfile = {
        id: `pl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        casinoId: generateCasinoId(),
        fullName: input.fullName.trim(),
        username: trimmedUser,
        email: trimmedEmail,
        department: input.department.trim(),
        passwordHash: btoa(input.password),
        avatarId: input.avatarId || 'ace-cyan',
        createdAt: new Date().toISOString(),
        startingBonusClaimed: true,
        ceoOutfitUnlocked: false,
        employeeOfTheMonth: false,
      };

      const nextPlayers = [...players, newPlayer];
      setPlayers(nextPlayers);
      storageService.set(STORAGE_KEYS.PLAYERS, nextPlayers);

      walletService.grantStartingBonusOnce(newPlayer.id, adminConfig.startingChips);
      setActivePlayerId(newPlayer.id);
      storageService.set(STORAGE_KEYS.ACTIVE_PLAYER_ID, newPlayer.id);
      setBalanceTick((t) => t + 1);
      emitChipFly(adminConfig.startingChips, 'gain', 'Welcome Bonus');
      triggerMascotMood('happy', `Welcome ${newPlayer.fullName}! ${adminConfig.startingChips} virtual chips allocated.`);

      return { ok: true };
    },
    [players, adminConfig.startingChips, emitChipFly, triggerMascotMood, hydrateSupabaseUser]
  );

  const loginPlayer = useCallback(
    async (identifier: string, password: string): Promise<AuthResult> => {
      const cleanId = identifier.trim().toLowerCase();

      if (isSupabaseConfigured && supabase && cleanId.includes('@')) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanId,
          password,
        });
        if (error) {
          return { ok: false, error: error.message };
        }
        if (data.user) {
          const md = (data.user.user_metadata || {}) as Record<string, string>;
          await hydrateSupabaseUser(data.user.id, {
            email: data.user.email,
            fullName: md.full_name,
            username: md.username,
            department: md.department,
            avatarId: md.avatar_id,
            casinoId: md.casino_id,
          });
          triggerMascotMood('happy', 'Signed in with Supabase! Your live wallet is synced.');
          return { ok: true };
        }
      }

      const found = players.find(
        (p) =>
          p.username.toLowerCase() === cleanId ||
          p.email.toLowerCase() === cleanId ||
          p.casinoId.toLowerCase() === cleanId
      );
      if (!found) {
        return {
          ok: false,
          error: isSupabaseConfigured
            ? 'Please enter your registered email & password for Supabase login, or use Demo Quick Login.'
            : 'Account not found in local demo storage. Register first or use Demo Quick Login.',
        };
      }
      if (found.passwordHash !== btoa(password)) {
        return { ok: false, error: 'Incorrect password.' };
      }
      setActivePlayerId(found.id);
      storageService.set(STORAGE_KEYS.ACTIVE_PLAYER_ID, found.id);
      setBalanceTick((t) => t + 1);
      triggerMascotMood('happy', `Welcome back, ${found.username}! Ready for the tables?`);
      return { ok: true };
    },
    [players, triggerMascotMood, hydrateSupabaseUser]
  );

  const loginDemoPlayer = useCallback(() => {
    const existingDemo = players.find((p) => p.username === 'nova_fest');
    if (existingDemo) {
      setActivePlayerId(existingDemo.id);
      storageService.set(STORAGE_KEYS.ACTIVE_PLAYER_ID, existingDemo.id);
      setBalanceTick((t) => t + 1);
      triggerMascotMood('happy', 'Demo Fest Challenger loaded. All tables unlocked!');
      return;
    }

    const demoProfile: PlayerProfile = {
      id: 'pl-demo-challenger',
      casinoId: 'CV-2026',
      fullName: 'Nova Fest Challenger',
      username: 'nova_fest',
      email: 'nova@casinoverse.demo',
      department: 'Computer Science',
      passwordHash: btoa('demo1234'),
      avatarId: 'ace-cyan',
      createdAt: new Date().toISOString(),
      startingBonusClaimed: true,
      ceoOutfitUnlocked: false,
      employeeOfTheMonth: false,
    };

    const nextPlayers = [...players, demoProfile];
    setPlayers(nextPlayers);
    storageService.set(STORAGE_KEYS.PLAYERS, nextPlayers);
    walletService.grantStartingBonusOnce(demoProfile.id, adminConfig.startingChips);
    setActivePlayerId(demoProfile.id);
    storageService.set(STORAGE_KEYS.ACTIVE_PLAYER_ID, demoProfile.id);
    setBalanceTick((t) => t + 1);
    emitChipFly(adminConfig.startingChips, 'gain', 'Demo Starting Chips');
    triggerMascotMood('happy', 'Demo player ready with 1,000 virtual chips!');
  }, [players, adminConfig.startingChips, emitChipFly, triggerMascotMood]);

  const logoutPlayer = useCallback(async () => {
    if (isSupabaseConfigured && supabase && sbPlayer) {
      await supabase.auth.signOut();
      setSbPlayer(null);
    }
    setActivePlayerId(null);
    storageService.remove(STORAGE_KEYS.ACTIVE_PLAYER_ID);
  }, [sbPlayer]);

  const deductWallet = useCallback(
    (amount: number, reason: string, opKey?: string) => {
      if (!currentPlayer) return { ok: false, error: 'Sign in to place virtual chips.' };
      const safeAmount = Math.floor(amount);
      if (safeAmount <= 0) return { ok: false, error: 'Entry amount must be positive.' };

      if (sbPlayer) {
        if (sbBalance < safeAmount) {
          return { ok: false, error: `Insufficient virtual chips. You have ${sbBalance.toLocaleString()} chips.` };
        }
        const prev = sbBalance;
        const next = prev - safeAmount;
        setSbBalance(next);
        const optimisticTx: WalletTransaction = {
          id: `TX-${Date.now().toString(36).toUpperCase()}`,
          playerId: sbPlayer.id,
          type: 'GAME_ENTRY',
          amount: -safeAmount,
          previousBalance: prev,
          newBalance: next,
          reason,
          timestamp: new Date().toISOString(),
        };
        setSbTransactions((t) => [optimisticTx, ...t]);
        emitChipFly(safeAmount, 'spend', reason);

        supabaseDataService
          .deductChips(safeAmount, reason)
          .then((res) => {
            if (typeof res.balance === 'number') setSbBalance(res.balance);
            refreshPublicSupabase();
          })
          .catch(() => {});
        return { ok: true };
      }

      const res = walletService.deductChips(currentPlayer.id, safeAmount, reason, opKey);
      if (res.success) {
        setBalanceTick((t) => t + 1);
        emitChipFly(safeAmount, 'spend', reason);
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [currentPlayer, sbPlayer, sbBalance, emitChipFly, refreshPublicSupabase]
  );

  const creditWallet = useCallback(
    (
      amount: number,
      type: Exclude<TransactionType, 'STARTING_BONUS' | 'GAME_ENTRY'>,
      reason: string,
      uniqueClaimId?: string
    ) => {
      if (!currentPlayer) return { ok: false, error: 'Sign in first.' };
      const safeAmount = Math.floor(amount);
      if (safeAmount <= 0) return { ok: false, error: 'Credit amount must be positive.' };

      if (sbPlayer) {
        const prev = sbBalance;
        const next = prev + safeAmount;
        setSbBalance(next);
        const optimisticTx: WalletTransaction = {
          id: `TX-${Date.now().toString(36).toUpperCase()}`,
          playerId: sbPlayer.id,
          type,
          amount: safeAmount,
          previousBalance: prev,
          newBalance: next,
          reason,
          timestamp: new Date().toISOString(),
        };
        setSbTransactions((t) => [optimisticTx, ...t]);
        emitChipFly(safeAmount, 'gain', reason);

        supabaseDataService
          .creditChips(safeAmount, type, reason, uniqueClaimId)
          .then((res) => {
            if (typeof res.balance === 'number') setSbBalance(res.balance);
            refreshPublicSupabase();
          })
          .catch(() => {});
        return { ok: true };
      }

      const res = walletService.creditChips(currentPlayer.id, safeAmount, type, reason, uniqueClaimId);
      if (res.success) {
        setBalanceTick((t) => t + 1);
        emitChipFly(safeAmount, 'gain', reason);
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [currentPlayer, sbPlayer, sbBalance, emitChipFly, refreshPublicSupabase]
  );

  const recordGameOutcome = useCallback(
    (record: Omit<GameRecord, 'id' | 'playerId' | 'timestamp'>) => {
      if (!currentPlayer) return;
      const newRec: GameRecord = {
        ...record,
        id: `gm-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        playerId: currentPlayer.id,
        timestamp: new Date().toISOString(),
      };

      if (sbPlayer) {
        setSbGameRecords((prev) => [newRec, ...prev]);
        supabaseDataService
          .insertGameRecord(sbPlayer.id, record)
          .then(() => refreshPublicSupabase())
          .catch(() => {});
      } else {
        setGameRecords((prev) => {
          const next = [newRec, ...prev];
          storageService.set(STORAGE_KEYS.GAME_RECORDS, next);
          return next;
        });
      }

      setHypeFeed((prev) => [
        {
          id: `hype-${Date.now()}`,
          actor: currentPlayer.fullName,
          action: `${record.outcome === 'WIN' ? 'Won' : record.outcome === 'PUSH' ? 'Pushed' : 'Played'} ${record.gameName} (${record.netProfit >= 0 ? `+${record.netProfit}` : record.netProfit} chips)`,
          timestamp: 'Just now',
          isSimulated: false,
        },
        ...prev.slice(0, 7),
      ]);

      if (record.outcome === 'WIN') {
        triggerMascotMood('happy', `Nice play in ${record.gameName}! +${record.payout} chips!`);
      }
    },
    [currentPlayer, sbPlayer, triggerMascotMood, refreshPublicSupabase]
  );

  const claimMission = useCallback(
    (missionId: string) => {
      if (!currentPlayer) return { ok: false, error: 'Sign in to claim missions.' };
      const mission = missions.find((m) => m.id === missionId);
      const progress = missionProgressList.find((p) => p.missionId === missionId);
      if (!mission || !progress) return { ok: false, error: 'Mission not found.' };
      if (!progress.completed) return { ok: false, error: 'Mission objectives are not complete yet.' };
      if (progress.claimed) return { ok: false, error: 'Mission reward already claimed.' };

      if (sbPlayer) {
        setSbClaimedMissions((prev) => [...prev, missionId]);
        creditWallet(mission.reward, 'MISSION_REWARD', `Bounty Mission: ${mission.title}`, `MIS-${mission.id}`);
        supabaseDataService.insertMissionClaim(sbPlayer.id, missionId).catch(() => {});
        triggerMascotMood('happy', `Mission claimed! +${mission.reward} chips secured.`);
        return { ok: true };
      }

      const res = walletService.creditChips(
        currentPlayer.id,
        mission.reward,
        'MISSION_REWARD',
        `Bounty Mission: ${mission.title}`,
        `MIS-${mission.id}`
      );
      if (!res.success) return { ok: false, error: res.error };

      setClaimedMissionsMap((prev) => {
        const current = prev[currentPlayer.id] ?? [];
        const updated = { ...prev, [currentPlayer.id]: [...current, missionId] };
        storageService.set(STORAGE_KEYS.CLAIMED_MISSIONS, updated);
        return updated;
      });
      setBalanceTick((t) => t + 1);
      emitChipFly(mission.reward, 'gain', mission.title);
      triggerMascotMood('happy', `Mission claimed! +${mission.reward} chips secured.`);
      return { ok: true };
    },
    [currentPlayer, sbPlayer, missions, missionProgressList, creditWallet, emitChipFly, triggerMascotMood]
  );

  const completeLogicChallenge = useCallback(
    (challengeId: string, reward: number, title: string) => {
      if (!currentPlayer) return { ok: false, error: 'Sign in to earn Comeback Mission rewards.' };
      const alreadyDone = (logicDoneMap[currentPlayer.id] ?? []).includes(challengeId);
      if (alreadyDone) return { ok: false, error: 'You already solved this Comeback Logic Challenge.' };

      const res = creditWallet(reward, 'MISSION_REWARD', `Comeback Logic Challenge: ${title}`, `LOGIC-${challengeId}`);
      if (!res.ok) return res;

      setLogicDoneMap((prev) => {
        const current = prev[currentPlayer.id] ?? [];
        const updated = { ...prev, [currentPlayer.id]: [...current, challengeId] };
        storageService.set(STORAGE_KEYS.LOGIC_CHALLENGES_DONE, updated);
        return updated;
      });
      return { ok: true };
    },
    [currentPlayer, logicDoneMap, creditWallet]
  );

  const joinTable = useCallback(
    (tableId: string) => {
      const target = tables.find((t) => t.id === tableId);
      if (!target) return { ok: false, error: 'Table not found.' };
      if (target.status === 'FULL' || target.currentPlayers >= target.maxPlayers) {
        return { ok: false, error: 'This table is currently FULL. Pick an Available table or adjust occupancy in Admin.' };
      }

      setTables((prev) => {
        const next = prev.map((t) => {
          if (t.id === joinedTableId && t.id !== tableId) {
            const dec = Math.max(0, t.currentPlayers - 1);
            return { ...t, currentPlayers: dec, status: dec < t.maxPlayers ? ('AVAILABLE' as TableStatus) : t.status };
          }
          if (t.id === tableId && t.id !== joinedTableId) {
            const inc = Math.min(t.maxPlayers, t.currentPlayers + 1);
            return { ...t, currentPlayers: inc, status: inc >= t.maxPlayers ? ('FULL' as TableStatus) : ('IN PROGRESS' as TableStatus) };
          }
          return t;
        });
        storageService.set(STORAGE_KEYS.TABLE_OCCUPANCY, next);
        return next;
      });

      setJoinedTableId(tableId);
      storageService.set(STORAGE_KEYS.JOINED_TABLE, tableId);
      return { ok: true };
    },
    [tables, joinedTableId]
  );

  const leaveTable = useCallback(
    (tableId: string) => {
      setTables((prev) => {
        const next = prev.map((t) => {
          if (t.id === tableId) {
            const dec = Math.max(0, t.currentPlayers - 1);
            return { ...t, currentPlayers: dec, status: 'AVAILABLE' as TableStatus };
          }
          return t;
        });
        storageService.set(STORAGE_KEYS.TABLE_OCCUPANCY, next);
        return next;
      });
      if (joinedTableId === tableId) {
        setJoinedTableId(null);
        storageService.remove(STORAGE_KEYS.JOINED_TABLE);
      }
    },
    [joinedTableId]
  );

  const createDuel = useCallback(
    (opponentName: string, opponentCasinoId: string, gameId: GameId, wager: number) => {
      if (!currentPlayer) return { ok: false, error: 'Sign in to send a Friend Duel.' };
      if (wager <= 0 || wager > balance) return { ok: false, error: 'Invalid wager or insufficient virtual chips.' };

      const newDuel: DuelChallenge = {
        id: `duel-${Date.now().toString(36)}`,
        challengerName: currentPlayer.fullName,
        challengerCasinoId: currentPlayer.casinoId,
        opponentName,
        opponentCasinoId,
        gameId,
        wager,
        status: 'PENDING',
        timestamp: new Date().toISOString(),
        isSimulated: true,
      };
      setDuels((prev) => {
        const next = [newDuel, ...prev];
        storageService.set(STORAGE_KEYS.DUELS, next);
        return next;
      });
      return { ok: true };
    },
    [currentPlayer, balance]
  );

  const respondToDuel = useCallback((duelId: string, accept: boolean) => {
    setDuels((prev) => {
      const next = prev.map((d) =>
        d.id === duelId ? { ...d, status: accept ? ('ACCEPTED' as const) : ('DECLINED' as const) } : d
      );
      storageService.set(STORAGE_KEYS.DUELS, next);
      return next;
    });
  }, []);

  const resolveDuelMatch = useCallback(
    (duelId: string) => {
      if (!currentPlayer) return;
      const duel = duels.find((d) => d.id === duelId);
      if (!duel) return;

      const playerWon = Math.random() >= 0.45;
      const winnerName = playerWon ? currentPlayer.fullName : duel.opponentName === 'You' ? duel.challengerName : duel.opponentName;

      if (playerWon) {
        creditWallet(
          duel.wager,
          'CHALLENGE_REWARD',
          `Friend Duel Victory vs ${duel.opponentName === 'You' ? duel.challengerName : duel.opponentName}`,
          `DUEL-${duel.id}`
        );
      } else {
        deductWallet(Math.min(duel.wager, balance), `Friend Duel Stake (${duel.gameId})`);
      }

      setDuels((prev) => {
        const next = prev.map((d) =>
          d.id === duelId
            ? {
                ...d,
                status: 'COMPLETED' as const,
                winnerName,
                summary: `${winnerName} won ${duel.wager} chips in ${duel.gameId} (Demo Duel)`,
              }
            : d
        );
        storageService.set(STORAGE_KEYS.DUELS, next);
        return next;
      });
    },
    [currentPlayer, duels, balance, creditWallet, deductWallet]
  );

  const recordHireOrFireResult = useCallback(
    (won: boolean, score: number) => {
      if (!currentPlayer) return;
      const pid = currentPlayer.id;

      if (sbPlayer) {
        setSbHireOrFire((prev) => ({
          wins: prev.wins + (won ? 1 : 0),
          losses: prev.losses + (won ? 0 : 1),
          bestScore: Math.max(prev.bestScore, score),
          lastPlayedAt: new Date().toISOString(),
        }));
        if (won) {
          setSbPlayer((prev) => (prev ? { ...prev, ceoOutfitUnlocked: true, employeeOfTheMonth: true } : prev));
          triggerMascotMood('happy', 'YOU ARE HIRED! Employee of the Month & CEO Outfit unlocked!');
        } else {
          triggerMascotMood('bored', 'Mr. Ledger passed this time. Ready for a rematch?');
        }
        supabaseDataService.recordHireOrFire(won, score).catch(() => {});
        return;
      }

      setHireOrFireMap((prev) => {
        const current = prev[pid] ?? { wins: 0, losses: 0, bestScore: 0 };
        const updated: Record<string, HireOrFireStats> = {
          ...prev,
          [pid]: {
            wins: current.wins + (won ? 1 : 0),
            losses: current.losses + (won ? 0 : 1),
            bestScore: Math.max(current.bestScore, score),
            lastPlayedAt: new Date().toISOString(),
          },
        };
        storageService.set(STORAGE_KEYS.HIRE_OR_FIRE, updated);
        return updated;
      });

      if (won) {
        setPlayers((prev) => {
          const next = prev.map((p) =>
            p.id === pid ? { ...p, ceoOutfitUnlocked: true, employeeOfTheMonth: true } : p
          );
          storageService.set(STORAGE_KEYS.PLAYERS, next);
          return next;
        });
        triggerMascotMood('happy', 'YOU ARE HIRED! Employee of the Month & CEO Outfit unlocked!');
      } else {
        triggerMascotMood('bored', 'Mr. Ledger passed this time. Ready for a rematch?');
      }
    },
    [currentPlayer, sbPlayer, triggerMascotMood]
  );

  const updateAdminConfig = useCallback((partial: Partial<AdminConfig>) => {
    setAdminConfig((prev) => {
      const next = { ...prev, ...partial };
      storageService.set(STORAGE_KEYS.ADMIN_CONFIG, next);
      return next;
    });
  }, []);

  const updateTableStatus = useCallback((tableId: string, status: TableStatus, occupancy?: number) => {
    setTables((prev) => {
      const next = prev.map((t) => {
        if (t.id !== tableId) return t;
        return {
          ...t,
          status,
          currentPlayers:
            occupancy !== undefined
              ? Math.min(t.maxPlayers, Math.max(0, occupancy))
              : status === 'FULL'
              ? t.maxPlayers
              : status === 'AVAILABLE'
              ? Math.min(3, t.maxPlayers - 1)
              : t.currentPlayers,
        };
      });
      storageService.set(STORAGE_KEYS.TABLE_OCCUPANCY, next);
      return next;
    });
  }, []);

  const addCustomMission = useCallback((mission: Omit<MissionDefinition, 'id'>) => {
    const newMission: MissionDefinition = {
      ...mission,
      id: `mission-custom-${Date.now().toString(36)}`,
    };
    setCustomMissions((prev) => {
      const next = [...prev, newMission];
      storageService.set(STORAGE_KEYS.CUSTOM_MISSIONS, next);
      return next;
    });
  }, []);

  const adminAdjustPlayerChips = useCallback(
    (playerId: string, delta: number, reason: string) => {
      if (delta > 0) {
        walletService.creditChips(playerId, delta, 'ADMIN_ADJUSTMENT', reason || 'Admin Demo Chip Grant');
      } else if (delta < 0) {
        walletService.deductChips(playerId, Math.abs(delta), reason || 'Admin Demo Chip Deduction');
      }
      setBalanceTick((t) => t + 1);
    },
    []
  );

  const leaderboardEntries = useMemo(() => {
    void balanceTick;

    const sbRows = (sbLeaderboard ?? []).map((row) => ({
      id: row.id,
      casinoId: row.casino_id,
      name: row.full_name,
      username: row.username,
      department: row.department,
      avatarId: row.avatar_id,
      chips: row.id === sbPlayer?.id ? sbBalance : row.virtual_balance,
      wins: row.wins,
      gamesPlayed: row.games_played,
      isCurrentUser: sbPlayer?.id === row.id,
      isDemo: false,
      rankChange: 0,
    }));

    const localEntries = players
      .filter((p) => !sbRows.some((s) => s.id === p.id))
      .map((p) => {
        const recs = gameRecords.filter((r) => r.playerId === p.id);
        return {
          id: p.id,
          casinoId: p.casinoId,
          name: p.fullName,
          username: p.username,
          department: p.department,
          avatarId: p.avatarId,
          chips: walletService.getBalance(p.id),
          wins: recs.filter((r) => r.outcome === 'WIN').length,
          gamesPlayed: recs.length,
          isCurrentUser: !sbPlayer && currentPlayer?.id === p.id,
          isDemo: false,
          rankChange: 0,
        };
      });

    const demoEntries = DEMO_COMPETITORS.map((d, idx) => ({
      id: d.id,
      casinoId: d.casinoId,
      name: d.name,
      username: d.username,
      department: d.department,
      avatarId: d.avatarId,
      chips: d.chips,
      wins: d.wins,
      gamesPlayed: d.gamesPlayed,
      isCurrentUser: false,
      isDemo: true,
      rankChange: d.previousRank - (idx + 1),
    }));

    return [...sbRows, ...localEntries, ...demoEntries].sort((a, b) => b.chips - a.chips);
  }, [sbLeaderboard, sbPlayer, sbBalance, players, gameRecords, currentPlayer, balanceTick]);

  const currentPlayerRank = useMemo(() => {
    if (!currentPlayer) return 0;
    const idx = leaderboardEntries.findIndex((e) => e.id === currentPlayer.id);
    return idx >= 0 ? idx + 1 : 0;
  }, [leaderboardEntries, currentPlayer]);

  const value: CasinoContextValue = {
    players,
    currentPlayer,
    balance,
    transactions,
    allTransactions,
    gameRecords: playerRecords,
    missions,
    missionProgressList,
    unlockedAchievements,
    completedLogicChallenges,
    tables,
    joinedTableId,
    duels,
    hypeFeed,
    adminConfig,
    hireOrFireStats,
    currentWinStreak,
    bestWinStreak,
    mascotMood,
    mascotMessage,
    inactivitySecondsLeft,
    chipFlyEvents,
    storageMode,
    isLiveSupabaseSession,
    supabaseSchemaWarning,
    registerPlayer,
    loginPlayer,
    loginDemoPlayer,
    logoutPlayer,
    deductWallet,
    creditWallet,
    recordGameOutcome,
    claimMission,
    completeLogicChallenge,
    joinTable,
    leaveTable,
    createDuel,
    respondToDuel,
    resolveDuelMatch,
    recordHireOrFireResult,
    triggerMascotMood,
    resetInactivityTimer,
    updateAdminConfig,
    updateTableStatus,
    addCustomMission,
    adminAdjustPlayerChips,
    leaderboardEntries,
    currentPlayerRank,
    bouncerCleared,
    unlockBouncer,
    lockBouncer,
  };

  return <CasinoContext.Provider value={value}>{children}</CasinoContext.Provider>;
};

export function useCasino(): CasinoContextValue {
  const ctx = useContext(CasinoContext);
  if (!ctx) throw new Error('useCasino must be used within a CasinoProvider');
  return ctx;
}
