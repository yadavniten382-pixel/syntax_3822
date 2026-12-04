import {
  AchievementDefinition,
  AdminConfig,
  DemoCompetitor,
  DuelChallenge,
  HypeFeedItem,
  MissionDefinition,
  TableInfo,
} from '../types/casino';

export const ASSETS = {
  heroArena: '/src/assets/images/hero_casino_arena_1796370282157.jpg',
  cyberDice: '/src/assets/images/game_cyber_dice_1796370281982.jpg',
  neonBlackjack: '/src/assets/images/game_neon_blackjack_1796370282468.jpg',
  higherLower: '/src/assets/images/game_higher_lower_1796370282368.jpg',
  quantumRoulette: '/src/assets/images/game_quantum_roulette_1796370282325.jpg',
  trophy3d: '/src/assets/images/championship_trophy_3d_1796370283168.jpg',
} as const;

export const AVATAR_OPTIONS = [
  { id: 'ace-cyan', label: 'Cyan Strategist', color: '#22d3ee', bg: 'from-cyan-500/25 to-blue-700/35', monogram: 'CS' },
  { id: 'violet-fox', label: 'Violet Maverick', color: '#a78bfa', bg: 'from-violet-500/25 to-indigo-800/35', monogram: 'VM' },
  { id: 'gold-king', label: 'Gold Tactician', color: '#fbbf24', bg: 'from-amber-500/25 to-yellow-800/35', monogram: 'GT' },
  { id: 'emerald-quant', label: 'Emerald Quant', color: '#34d399', bg: 'from-emerald-500/25 to-teal-800/35', monogram: 'EQ' },
  { id: 'crimson-ace', label: 'Crimson Ace', color: '#fb7185', bg: 'from-rose-500/25 to-purple-800/35', monogram: 'CA' },
];

export const INITIAL_TABLES: TableInfo[] = [
  {
    id: 'table-cyber-dice',
    gameId: 'cyber-dice',
    name: 'Cyber Dice',
    description: 'Predict Low (2-6), Exact (7), or High (8-12) across dual precision 3D dice.',
    entryFee: 25,
    currentPlayers: 4,
    maxPlayers: 8,
    status: 'AVAILABLE',
    imagePath: ASSETS.cyberDice,
    rules: [
      'Select your virtual chip wager (minimum 25 chips).',
      'Choose Low (sum 2-6, pays 2x), Exact (sum 7, pays 5x), or High (sum 8-12, pays 2x).',
      'Two 6-sided dice roll in 3D space. Matching your prediction credits chips immediately.',
    ],
  },
  {
    id: 'table-neon-blackjack',
    gameId: 'neon-blackjack',
    name: 'Neon Blackjack',
    description: 'Outscore the house dealer up to 21 without busting on sleek obsidian cards.',
    entryFee: 50,
    currentPlayers: 5,
    maxPlayers: 6,
    status: 'IN PROGRESS',
    imagePath: ASSETS.neonBlackjack,
    rules: [
      'Closest hand total to 21 without exceeding 21 wins.',
      'Face cards (J, Q, K) count as 10; Aces count as 11 or 1 automatically.',
      'Hit to draw another card or Stand to hold. Dealer must draw until reaching 17.',
      'Natural 21 on the first two cards pays 2.5x. Standard win pays 2x. Tie pushes wager back.',
    ],
  },
  {
    id: 'table-higher-lower',
    gameId: 'higher-lower',
    name: 'Higher or Lower',
    description: 'Chain consecutive card predictions to build escalating streak multipliers.',
    entryFee: 25,
    currentPlayers: 3,
    maxPlayers: 10,
    status: 'AVAILABLE',
    imagePath: ASSETS.higherLower,
    rules: [
      'A base card is revealed face-up (Ace is highest at 14, 2 is lowest).',
      'Predict whether the next card drawn will be Higher or Lower.',
      'Each correct guess increases your streak multiplier (+0.45x per step). Cash out anytime or risk it for higher gains.',
      'An equal-value card counts as a tie and preserves your current streak without penalty.',
    ],
  },
  {
    id: 'table-quantum-roulette',
    gameId: 'quantum-roulette',
    name: 'Quantum Roulette',
    description: 'Select single numbers or colors on the rotating brushed-gold European wheel.',
    entryFee: 50,
    currentPlayers: 8,
    maxPlayers: 8,
    status: 'FULL',
    imagePath: ASSETS.quantumRoulette,
    rules: [
      'Choose a Color bet (Red or Black pays 2x, Green 0 pays 14x) or a Straight Number (0-36 pays 18x).',
      'Place your virtual chips and spin the wheel.',
      'Admin controls or table toggles can reopen full demo tables in the Lobby or Admin Console.',
    ],
  },
];

export const INITIAL_MISSIONS: MissionDefinition[] = [
  {
    id: 'mission-three-games',
    title: 'Play Three Different Games',
    description: 'Record at least one completed round across 3 distinct casino tables.',
    difficulty: 'Starter',
    reward: 250,
    target: 3,
    type: 'distinct_games',
  },
  {
    id: 'mission-two-wins',
    title: 'Win Two Consecutive Games',
    description: 'Achieve a back-to-back winning streak in any arena game.',
    difficulty: 'Tactical',
    reward: 350,
    target: 2,
    type: 'consecutive_wins',
  },
  {
    id: 'mission-all-games',
    title: 'Try Every Game Once',
    description: 'Experience all 4 core tables: Cyber Dice, Neon Blackjack, Higher or Lower, and Quantum Roulette.',
    difficulty: 'High Stakes',
    reward: 500,
    target: 4,
    type: 'all_games_once',
  },
  {
    id: 'mission-logic-challenge',
    title: 'Complete a Logic Challenge',
    description: 'Solve at least one Comeback Logic Challenge on the Missions page.',
    difficulty: 'Starter',
    reward: 200,
    target: 1,
    type: 'logic_challenge',
  },
];

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'ach-first-win',
    title: 'First Win',
    description: 'Claim victory in any CASINOVERSE game round.',
    reward: 100,
    iconKey: 'first_win',
  },
  {
    id: 'ach-lucky-seven',
    title: 'Lucky Seven',
    description: 'Hit an exact sum of 7 in Cyber Dice.',
    reward: 150,
    iconKey: 'lucky_seven',
  },
  {
    id: 'ach-winning-streak',
    title: 'Winning Streak',
    description: 'Reach 3 consecutive wins across arena games.',
    reward: 300,
    iconKey: 'win_streak',
  },
  {
    id: 'ach-high-roller',
    title: 'High Roller',
    description: 'Accumulate a virtual chip balance of 2,500 or more.',
    reward: 400,
    iconKey: 'high_roller',
  },
  {
    id: 'ach-game-explorer',
    title: 'Game Explorer',
    description: 'Play all four signature tables in the arena.',
    reward: 250,
    iconKey: 'game_explorer',
  },
  {
    id: 'ach-employee-month',
    title: 'Employee of the Month',
    description: 'Defeat Mr. Ledger in Hire or Fire – Interview Showdown.',
    reward: 500,
    iconKey: 'employee_month',
  },
];

export const DEMO_COMPETITORS: DemoCompetitor[] = [
  {
    id: 'demo-1',
    casinoId: 'CV-8841',
    name: 'Aarav Mehta',
    username: 'aarav_quant',
    department: 'Computer Science',
    avatarId: 'ace-cyan',
    chips: 3420,
    wins: 19,
    gamesPlayed: 28,
    previousRank: 1,
    isDemo: true,
  },
  {
    id: 'demo-2',
    casinoId: 'CV-4290',
    name: 'Diya Nair',
    username: 'diya_blitz',
    department: 'Data Science',
    avatarId: 'violet-fox',
    chips: 2890,
    wins: 15,
    gamesPlayed: 24,
    previousRank: 3,
    isDemo: true,
  },
  {
    id: 'demo-3',
    casinoId: 'CV-7712',
    name: 'Rohan Kulkarni',
    username: 'rohan_ace',
    department: 'Electronics',
    avatarId: 'gold-king',
    chips: 2410,
    wins: 12,
    gamesPlayed: 22,
    previousRank: 2,
    isDemo: true,
  },
  {
    id: 'demo-4',
    casinoId: 'CV-3105',
    name: 'Meera Iyer',
    username: 'meera_logic',
    department: 'Mechanical',
    avatarId: 'emerald-quant',
    chips: 1680,
    wins: 9,
    gamesPlayed: 18,
    previousRank: 4,
    isDemo: true,
  },
  {
    id: 'demo-5',
    casinoId: 'CV-5590',
    name: 'Kabir Sharma',
    username: 'kabir_deck',
    department: 'Design',
    avatarId: 'crimson-ace',
    chips: 1240,
    wins: 6,
    gamesPlayed: 14,
    previousRank: 5,
    isDemo: true,
  },
];

export const INITIAL_DUELS: DuelChallenge[] = [
  {
    id: 'duel-sim-1',
    challengerName: 'Diya Nair (Demo)',
    challengerCasinoId: 'CV-4290',
    opponentName: 'You',
    opponentCasinoId: 'LOCAL',
    gameId: 'cyber-dice',
    wager: 100,
    status: 'PENDING',
    timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    isSimulated: true,
  },
  {
    id: 'duel-sim-2',
    challengerName: 'Aarav Mehta (Demo)',
    challengerCasinoId: 'CV-8841',
    opponentName: 'Rohan Kulkarni (Demo)',
    opponentCasinoId: 'CV-7712',
    gameId: 'neon-blackjack',
    wager: 150,
    status: 'COMPLETED',
    winnerName: 'Aarav Mehta (Demo)',
    summary: '20 vs 18 in Neon Blackjack (Simulated Demo Match)',
    timestamp: new Date(Date.now() - 1000 * 60 * 48).toISOString(),
    isSimulated: true,
  },
];

export const INITIAL_HYPE_FEED: HypeFeedItem[] = [
  {
    id: 'hype-1',
    actor: 'Aarav Mehta',
    action: 'Hit Exact 7 on Cyber Dice for +250 virtual chips',
    timestamp: '2m ago',
    isSimulated: true,
  },
  {
    id: 'hype-2',
    actor: 'Diya Nair',
    action: 'Unlocked Winning Streak badge (3 consecutive wins)',
    timestamp: '7m ago',
    isSimulated: true,
  },
  {
    id: 'hype-3',
    actor: 'Rohan Kulkarni',
    action: 'Completed Try Every Game Once mission (+500 chips)',
    timestamp: '14m ago',
    isSimulated: true,
  },
];

export const DEFAULT_ADMIN_CONFIG: AdminConfig = {
  startingChips: 1000,
  eventActive: true,
  championshipActive: true,
  championshipEndsAt: new Date(Date.now() + 1000 * 60 * 60 * 5 + 1000 * 60 * 24).toISOString(),
  eventHeadline: 'TechFest Annual Virtual Arena Finals — Round 2 Open',
};

export interface InterviewChoice {
  id: string;
  label: string;
  tier: 'WITTY' | 'SAFE' | 'CRINGE';
  reaction: string;
  oneLiner: string;
}

export interface InterviewQuestion {
  id: string;
  topic: string;
  question: string;
  choices: InterviewChoice[];
}

export const RIVAL_BRAND = {
  name: 'VaultX',
  tagline: 'Ruthless Corporate Analytics & Boring Spreadsheets',
  interviewerName: 'Mr. Ledger',
  interviewerTitle: 'VP of Zero-Fun Compliance, VaultX',
};

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  {
    id: 'q-unique',
    topic: 'Platform Identity',
    question: 'What actually makes CASINOVERSE unique compared to our dull corporate dashboards at VaultX?',
    choices: [
      {
        id: 'u-witty',
        tier: 'WITTY',
        label: 'We turn strategy into 3D play without spreadsheets putting people to sleep.',
        reaction: 'Mr. Ledger visibly flinches as his monocle fogs up!',
        oneLiner: 'Wait—you mean users actually enjoy opening your app?!',
      },
      {
        id: 'u-safe',
        tier: 'SAFE',
        label: 'CASINOVERSE combines virtual play-money games, missions, and live fest rankings.',
        reaction: 'Mr. Ledger scribbles a reluctant checkmark on his clipboard.',
        oneLiner: 'Structured, compliant, and mildly entertaining. Acceptable.',
      },
      {
        id: 'u-cringe',
        tier: 'CRINGE',
        label: 'Because we added lots of random spinning neon shapes everywhere!',
        reaction: 'Mr. Ledger sighs and lowers his glasses slowly.',
        oneLiner: 'Aesthetic chaos is not a product strategy, candidate.',
      },
    ],
  },
  {
    id: 'q-wallet',
    topic: 'Virtual Economy',
    question: 'How does your virtual chip wallet stop players from abusing refreshes or negative balances?',
    choices: [
      {
        id: 'w-witty',
        tier: 'WITTY',
        label: 'One centralized ledger guards every chip—zero negative balances, zero double bonuses.',
        reaction: 'Mr. Ledger drops his fountain pen in shock!',
        oneLiner: 'Centralized transaction integrity? Even our auditors are impressed!',
      },
      {
        id: 'w-safe',
        tier: 'SAFE',
        label: 'A dedicated wallet service logs every credit and deduction with unique claim IDs.',
        reaction: 'Mr. Ledger nods stiffly at the ledger accuracy.',
        oneLiner: 'Clean audit trails. That passes basic compliance.',
      },
      {
        id: 'w-cringe',
        tier: 'CRINGE',
        label: 'We just trust players to manually type in whatever chip balance they feel like!',
        reaction: 'Mr. Ledger slams his red stamp onto the desk.',
        oneLiner: 'That is a catastrophic economic disaster waiting to happen!',
      },
    ],
  },
  {
    id: 'q-missions',
    topic: 'Engagement Loop',
    question: 'What are Bounty Missions, and why should a college fest attendee care about them?',
    choices: [
      {
        id: 'm-witty',
        tier: 'WITTY',
        label: 'They turn curiosity into chip rewards—play new tables, hit streaks, solve logic puzzles.',
        reaction: 'Mr. Ledger loosens his crimson tie nervously.',
        oneLiner: 'Real activity-linked progression? My quarterly KPIs are sweating!',
      },
      {
        id: 'm-safe',
        tier: 'SAFE',
        label: 'Missions track game variety, win streaks, and logic challenges for bonus virtual chips.',
        reaction: 'Mr. Ledger takes a measured sip of espresso.',
        oneLiner: 'Clear objectives, clear payouts. Very orderly.',
      },
      {
        id: 'm-cringe',
        tier: 'CRINGE',
        label: 'They are just decorative checkboxes that give infinite free coins when clicked twice.',
        reaction: 'Mr. Ledger raises an eyebrow in sharp disapproval.',
        oneLiner: 'Duplicate reward exploits? Next question before I faint.',
      },
    ],
  },
  {
    id: 'q-duels',
    topic: 'Social Competition',
    question: 'Why are Friend Duels useful inside a festival gaming arena?',
    choices: [
      {
        id: 'd-witty',
        tier: 'WITTY',
        label: 'Nothing sparks campus rivalry faster than challenging your roommate by Casino ID.',
        reaction: 'Mr. Ledger clutches his VaultX stress ball!',
        oneLiner: 'Organic campus virality?! We spent millions trying to buy that!',
      },
      {
        id: 'd-safe',
        tier: 'SAFE',
        label: 'Players can look up Casino IDs, set a wager, and compete head-to-head in supported games.',
        reaction: 'Mr. Ledger taps his pen against his notepad.',
        oneLiner: 'Direct 1v1 matchmaking makes logical sense.',
      },
      {
        id: 'd-cringe',
        tier: 'CRINGE',
        label: 'So players can argue in the hallway without keeping any match history.',
        reaction: 'Mr. Ledger pinches the bridge of his nose.',
        oneLiner: 'Unrecorded disputes help nobody, candidate.',
      },
    ],
  },
  {
    id: 'q-leaderboard',
    topic: 'Rankings',
    question: 'How does the CASINOVERSE Live Leaderboard keep the tournament transparent?',
    choices: [
      {
        id: 'l-witty',
        tier: 'WITTY',
        label: 'Live chip balances drive a 3D podium immediately—earn chips, climb ranks in real time.',
        reaction: 'Mr. Ledger’s patience meter cracks under the logic!',
        oneLiner: 'Instant podium updates without manual CSV exports? Sorcery!',
      },
      {
        id: 'l-safe',
        tier: 'SAFE',
        label: 'It ranks registered and demo players by current virtual chip balance with department filters.',
        reaction: 'Mr. Ledger adjusts his monocle thoughtfully.',
        oneLiner: 'Searchable and transparent. I respect clean sorting.',
      },
      {
        id: 'l-cringe',
        tier: 'CRINGE',
        label: 'Whoever bribes the mascot with pizza gets placed on top of the gold podium.',
        reaction: 'Mr. Ledger glares across the mahogany desk.',
        oneLiner: 'Integrity violation! Security—wait, we are in a virtual arena.',
      },
    ],
  },
  {
    id: 'q-fairplay',
    topic: 'Ethics & Fair Play',
    question: 'Why is fair play—and virtual play money only—critical for this college fest platform?',
    choices: [
      {
        id: 'f-witty',
        tier: 'WITTY',
        label: 'Zero real-money risk means 100% skill, laughs, and pure campus bragging rights.',
        reaction: 'Mr. Ledger looks genuinely stunned by the integrity!',
        oneLiner: 'Wait... fun without financial hazard? I might actually like your platform!',
      },
      {
        id: 'f-safe',
        tier: 'SAFE',
        label: 'Virtual chips keep competition safe, accessible to every student, and free of cash payouts.',
        reaction: 'Mr. Ledger stamps "COMPLIANT" with grudging respect.',
        oneLiner: 'Safe, inclusive, and festival-ready. Solid answer.',
      },
      {
        id: 'f-cringe',
        tier: 'CRINGE',
        label: 'Rules are optional as long as nobody reads the footer disclaimer.',
        reaction: 'Mr. Ledger reaches straight for the rejection folder!',
        oneLiner: 'Never tell a compliance officer that disclaimers are optional!',
      },
    ],
  },
];
