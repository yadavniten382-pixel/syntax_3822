const NAMESPACE = 'casinoverse_v1_';

export const STORAGE_KEYS = {
  PLAYERS: `${NAMESPACE}players`,
  ACTIVE_PLAYER_ID: `${NAMESPACE}active_player_id`,
  BALANCES: `${NAMESPACE}balances`,
  TRANSACTIONS: `${NAMESPACE}transactions`,
  GAME_RECORDS: `${NAMESPACE}game_records`,
  CLAIMED_MISSIONS: `${NAMESPACE}claimed_missions`,
  UNLOCKED_ACHIEVEMENTS: `${NAMESPACE}unlocked_achievements`,
  LOGIC_CHALLENGES_DONE: `${NAMESPACE}logic_challenges_done`,
  DUELS: `${NAMESPACE}duels`,
  HIRE_OR_FIRE: `${NAMESPACE}hire_or_fire`,
  ADMIN_CONFIG: `${NAMESPACE}admin_config`,
  TABLE_OCCUPANCY: `${NAMESPACE}table_occupancy`,
  JOINED_TABLE: `${NAMESPACE}joined_table`,
  CUSTOM_MISSIONS: `${NAMESPACE}custom_missions`,
  SOUND_MUTED: `${NAMESPACE}sound_muted`,
} as const;

export const storageService = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  },

  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      console.error('Failed saving to localStorage:', err);
    }
  },

  remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore
    }
  },
};
