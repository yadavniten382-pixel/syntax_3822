import { storageService, STORAGE_KEYS } from './storageService';
import { TransactionType, WalletTransaction } from '../types/casino';

export interface WalletResult {
  success: boolean;
  balance: number;
  transaction?: WalletTransaction;
  error?: string;
}

const processedOperationKeys = new Set<string>();

function generateTxId(): string {
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `TX-${Date.now().toString(36).toUpperCase()}-${rand}`;
}

export const walletService = {
  getBalance(playerId: string): number {
    if (!playerId) return 0;
    const balances = storageService.get<Record<string, number>>(STORAGE_KEYS.BALANCES, {});
    return Math.max(0, balances[playerId] ?? 0);
  },

  getTransactions(playerId: string): WalletTransaction[] {
    if (!playerId) return [];
    const all = storageService.get<WalletTransaction[]>(STORAGE_KEYS.TRANSACTIONS, []);
    return all
      .filter((tx) => tx.playerId === playerId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  },

  getAllTransactions(): WalletTransaction[] {
    return storageService
      .get<WalletTransaction[]>(STORAGE_KEYS.TRANSACTIONS, [])
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  },

  grantStartingBonusOnce(playerId: string, startingAmount: number): WalletResult {
    const existing = this.getTransactions(playerId).find((t) => t.type === 'STARTING_BONUS');
    const balances = storageService.get<Record<string, number>>(STORAGE_KEYS.BALANCES, {});

    if (existing) {
      return {
        success: false,
        balance: balances[playerId] ?? 0,
        error: 'Starting bonus already granted for this account.',
      };
    }

    const safeAmount = Math.max(0, Math.floor(startingAmount));
    const prev = balances[playerId] ?? 0;
    const next = prev + safeAmount;
    balances[playerId] = next;
    storageService.set(STORAGE_KEYS.BALANCES, balances);

    const tx: WalletTransaction = {
      id: generateTxId(),
      playerId,
      type: 'STARTING_BONUS',
      amount: safeAmount,
      previousBalance: prev,
      newBalance: next,
      reason: 'Welcome Virtual Chip Allocation (One-Time Registration Bonus)',
      timestamp: new Date().toISOString(),
    };

    const allTx = storageService.get<WalletTransaction[]>(STORAGE_KEYS.TRANSACTIONS, []);
    storageService.set(STORAGE_KEYS.TRANSACTIONS, [tx, ...allTx]);

    return { success: true, balance: next, transaction: tx };
  },

  deductChips(
    playerId: string,
    amount: number,
    reason: string,
    operationKey?: string
  ): WalletResult {
    const safeAmount = Math.floor(amount);
    if (safeAmount <= 0) {
      return {
        success: false,
        balance: this.getBalance(playerId),
        error: 'Entry amount must be greater than zero.',
      };
    }

    if (operationKey) {
      if (processedOperationKeys.has(operationKey)) {
        return {
          success: false,
          balance: this.getBalance(playerId),
          error: 'Duplicate deduction blocked.',
        };
      }
      processedOperationKeys.add(operationKey);
      setTimeout(() => processedOperationKeys.delete(operationKey), 2500);
    }

    const balances = storageService.get<Record<string, number>>(STORAGE_KEYS.BALANCES, {});
    const prev = Math.max(0, balances[playerId] ?? 0);

    if (prev < safeAmount) {
      return {
        success: false,
        balance: prev,
        error: `Insufficient virtual chips. You have ${prev.toLocaleString()} chips.`,
      };
    }

    const next = prev - safeAmount;
    balances[playerId] = next;
    storageService.set(STORAGE_KEYS.BALANCES, balances);

    const tx: WalletTransaction = {
      id: generateTxId(),
      playerId,
      type: 'GAME_ENTRY',
      amount: -safeAmount,
      previousBalance: prev,
      newBalance: next,
      reason,
      timestamp: new Date().toISOString(),
    };

    const allTx = storageService.get<WalletTransaction[]>(STORAGE_KEYS.TRANSACTIONS, []);
    storageService.set(STORAGE_KEYS.TRANSACTIONS, [tx, ...allTx]);

    return { success: true, balance: next, transaction: tx };
  },

  creditChips(
    playerId: string,
    amount: number,
    type: Exclude<TransactionType, 'STARTING_BONUS' | 'GAME_ENTRY'>,
    reason: string,
    uniqueClaimId?: string
  ): WalletResult {
    const safeAmount = Math.floor(amount);
    if (safeAmount <= 0) {
      return {
        success: false,
        balance: this.getBalance(playerId),
        error: 'Credit amount must be positive.',
      };
    }

    if (uniqueClaimId) {
      const existing = this.getTransactions(playerId).find((t) =>
        t.reason.includes(`[${uniqueClaimId}]`)
      );
      if (existing) {
        return {
          success: false,
          balance: this.getBalance(playerId),
          error: 'This reward has already been claimed.',
        };
      }
    }

    const balances = storageService.get<Record<string, number>>(STORAGE_KEYS.BALANCES, {});
    const prev = Math.max(0, balances[playerId] ?? 0);
    const next = prev + safeAmount;
    balances[playerId] = next;
    storageService.set(STORAGE_KEYS.BALANCES, balances);

    const formattedReason = uniqueClaimId ? `${reason} [${uniqueClaimId}]` : reason;

    const tx: WalletTransaction = {
      id: generateTxId(),
      playerId,
      type,
      amount: safeAmount,
      previousBalance: prev,
      newBalance: next,
      reason: formattedReason,
      timestamp: new Date().toISOString(),
    };

    const allTx = storageService.get<WalletTransaction[]>(STORAGE_KEYS.TRANSACTIONS, []);
    storageService.set(STORAGE_KEYS.TRANSACTIONS, [tx, ...allTx]);

    return { success: true, balance: next, transaction: tx };
  },
};
