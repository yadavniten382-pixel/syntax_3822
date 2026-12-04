// Pure game logic modules for CASINOVERSE games

// ---------------- 1. CYBER DICE ----------------
export type DiceBetType = 'LOW' | 'EXACT' | 'HIGH';

export interface DiceRollResult {
  die1: number;
  die2: number;
  total: number;
  won: boolean;
  multiplier: number;
  payout: number;
  message: string;
}

export function playCyberDiceRound(betType: DiceBetType, wager: number): DiceRollResult {
  const die1 = Math.floor(Math.random() * 6) + 1;
  const die2 = Math.floor(Math.random() * 6) + 1;
  const total = die1 + die2;

  let won = false;
  let multiplier = 0;

  if (betType === 'LOW' && total >= 2 && total <= 6) {
    won = true;
    multiplier = 2;
  } else if (betType === 'HIGH' && total >= 8 && total <= 12) {
    won = true;
    multiplier = 2;
  } else if (betType === 'EXACT' && total === 7) {
    won = true;
    multiplier = 5;
  }

  const payout = won ? Math.floor(wager * multiplier) : 0;
  const message = won
    ? `Rolled ${die1} + ${die2} = ${total}. You won ${payout.toLocaleString()} virtual chips (${multiplier}x).`
    : `Rolled ${die1} + ${die2} = ${total}. Better luck on the next roll.`;

  return { die1, die2, total, won, multiplier, payout, message };
}

// ---------------- 2. PLAYING CARDS & NEON BLACKJACK ----------------
export type CardSuit = '♠' | '♥' | '♦' | '♣';
export type CardRank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

export interface PlayingCard {
  id: string;
  suit: CardSuit;
  rank: CardRank;
  numericRank: number; // Ace = 14 for Higher/Lower, 11/1 for Blackjack
  isRed: boolean;
}

const SUITS: CardSuit[] = ['♠', '♥', '♦', '♣'];
const RANKS: { rank: CardRank; numericRank: number }[] = [
  { rank: '2', numericRank: 2 },
  { rank: '3', numericRank: 3 },
  { rank: '4', numericRank: 4 },
  { rank: '5', numericRank: 5 },
  { rank: '6', numericRank: 6 },
  { rank: '7', numericRank: 7 },
  { rank: '8', numericRank: 8 },
  { rank: '9', numericRank: 9 },
  { rank: '10', numericRank: 10 },
  { rank: 'J', numericRank: 11 },
  { rank: 'Q', numericRank: 12 },
  { rank: 'K', numericRank: 13 },
  { rank: 'A', numericRank: 14 },
];

export function createShuffledDeck(): PlayingCard[] {
  const deck: PlayingCard[] = [];
  for (const suit of SUITS) {
    for (const r of RANKS) {
      deck.push({
        id: `${r.rank}${suit}-${Math.random().toString(36).slice(2, 6)}`,
        suit,
        rank: r.rank,
        numericRank: r.numericRank,
        isRed: suit === '♥' || suit === '♦',
      });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function calculateBlackjackScore(hand: PlayingCard[]): number {
  let total = 0;
  let aces = 0;

  for (const card of hand) {
    if (card.rank === 'A') {
      aces += 1;
      total += 11;
    } else if (['K', 'Q', 'J'].includes(card.rank)) {
      total += 10;
    } else {
      total += parseInt(card.rank, 10);
    }
  }

  while (total > 21 && aces > 0) {
    total -= 10;
    aces -= 1;
  }

  return total;
}

export function resolveBlackjackOutcome(
  playerHand: PlayingCard[],
  dealerHand: PlayingCard[],
  wager: number
): { outcome: 'WIN' | 'LOSS' | 'PUSH'; payout: number; message: string } {
  const playerScore = calculateBlackjackScore(playerHand);
  const dealerScore = calculateBlackjackScore(dealerHand);
  const playerBlackjack = playerHand.length === 2 && playerScore === 21;
  const dealerBlackjack = dealerHand.length === 2 && dealerScore === 21;

  if (playerScore > 21) {
    return {
      outcome: 'LOSS',
      payout: 0,
      message: `Bust at ${playerScore}. Dealer wins the hand.`,
    };
  }
  if (playerBlackjack && !dealerBlackjack) {
    const payout = Math.floor(wager * 2.5);
    return {
      outcome: 'WIN',
      payout,
      message: `Natural Blackjack! Won ${payout.toLocaleString()} virtual chips (2.5x).`,
    };
  }
  if (dealerBlackjack && !playerBlackjack) {
    return {
      outcome: 'LOSS',
      payout: 0,
      message: `Dealer hit Natural Blackjack (21).`,
    };
  }
  if (dealerScore > 21) {
    const payout = wager * 2;
    return {
      outcome: 'WIN',
      payout,
      message: `Dealer busted at ${dealerScore}! You win ${payout.toLocaleString()} virtual chips.`,
    };
  }
  if (playerScore > dealerScore) {
    const payout = wager * 2;
    return {
      outcome: 'WIN',
      payout,
      message: `Your ${playerScore} beats Dealer's ${dealerScore}. Won ${payout.toLocaleString()} virtual chips.`,
    };
  }
  if (playerScore === dealerScore) {
    return {
      outcome: 'PUSH',
      payout: wager,
      message: `Push at ${playerScore}. Your ${wager.toLocaleString()} chips were returned.`,
    };
  }
  return {
    outcome: 'LOSS',
    payout: 0,
    message: `Dealer's ${dealerScore} beats your ${playerScore}.`,
  };
}

// ---------------- 3. HIGHER OR LOWER ----------------
export type HiLoGuess = 'HIGHER' | 'LOWER';

export function getHiLoMultiplier(streak: number): number {
  return Number((1 + streak * 0.45).toFixed(2));
}

export function evaluateHiLoGuess(
  current: PlayingCard,
  next: PlayingCard,
  guess: HiLoGuess
): { correct: boolean; tie: boolean } {
  if (next.numericRank === current.numericRank) {
    return { correct: false, tie: true };
  }
  if (guess === 'HIGHER') {
    return { correct: next.numericRank > current.numericRank, tie: false };
  }
  return { correct: next.numericRank < current.numericRank, tie: false };
}

// ---------------- 4. QUANTUM ROULETTE ----------------
export type RouletteColor = 'RED' | 'BLACK' | 'GREEN';

const RED_NUMBERS = new Set([
  1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36,
]);

export const ROULETTE_WHEEL_ORDER = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24,
  16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26,
];

export function getRouletteColor(num: number): RouletteColor {
  if (num === 0) return 'GREEN';
  return RED_NUMBERS.has(num) ? 'RED' : 'BLACK';
}

export interface RouletteBet {
  type: 'NUMBER' | 'COLOR';
  numberValue?: number;
  colorValue?: RouletteColor;
}

export interface RouletteSpinResult {
  winningNumber: number;
  winningColor: RouletteColor;
  won: boolean;
  payout: number;
  message: string;
}

export function spinQuantumRoulette(bet: RouletteBet, wager: number): RouletteSpinResult {
  const winningNumber = Math.floor(Math.random() * 37);
  const winningColor = getRouletteColor(winningNumber);

  let won = false;
  let payout = 0;

  if (bet.type === 'NUMBER' && bet.numberValue === winningNumber) {
    won = true;
    payout = wager * 18; // Balanced fest payout
  } else if (bet.type === 'COLOR' && bet.colorValue === winningColor) {
    won = true;
    payout = winningColor === 'GREEN' ? wager * 14 : wager * 2;
  }

  const message = won
    ? `Ball landed on ${winningNumber} (${winningColor}). You won ${payout.toLocaleString()} virtual chips.`
    : `Ball landed on ${winningNumber} (${winningColor}). Try another spin.`;

  return { winningNumber, winningColor, won, payout, message };
}

// ---------------- 5. COMEBACK LOGIC CHALLENGES ----------------
export interface LogicChallenge {
  id: string;
  title: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  reward: number;
  explanation: string;
}

export const COMEBACK_LOGIC_CHALLENGES: LogicChallenge[] = [
  {
    id: 'logic-probability-7',
    title: 'Precision Dice Odds',
    prompt:
      'When rolling two standard 6-sided dice in Cyber Dice, which exact sum has the highest mathematical probability?',
    options: ['Sum of 2', 'Sum of 7', 'Sum of 11', 'Sum of 12'],
    correctIndex: 1,
    reward: 200,
    explanation: 'There are 6 combinations that sum to 7 (1+6, 2+5, 3+4, 4+3, 5+2, 6+1) out of 36 total outcomes.',
  },
  {
    id: 'logic-blackjack-ace',
    title: 'Soft Hand Strategy',
    prompt:
      'In Neon Blackjack, you hold an Ace and a 6 (Soft 17). You draw a 9. What is your optimal new hand total?',
    options: ['26 (Bust)', '16', '17', '21'],
    correctIndex: 1,
    reward: 225,
    explanation: 'The Ace automatically adjusts from 11 down to 1 so you do not bust: 1 + 6 + 9 = 16.',
  },
  {
    id: 'logic-cipher-sequence',
    title: 'Vault Sequence Puzzle',
    prompt: 'Identify the next virtual chip denomination in this geometric arena sequence: 25, 50, 100, 200, ___',
    options: ['300', '350', '400', '500'],
    correctIndex: 2,
    reward: 175,
    explanation: 'Each chip tier doubles the previous value (200 × 2 = 400).',
  },
];
