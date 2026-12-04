import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { ArrowLeft, BookOpen, Layers } from 'lucide-react';
import { useCasino } from '../../context/CasinoContext';
import {
  calculateBlackjackScore,
  createShuffledDeck,
  PlayingCard,
  resolveBlackjackOutcome,
} from '../../services/gameEngines';
import { soundService } from '../../services/soundService';
import { Chip3D } from '../../components/Chip3D';

const WAGER_OPTIONS = [25, 50, 100, 250];

const PlayingCardView: React.FC<{ card?: PlayingCard; hidden?: boolean }> = ({ card, hidden }) => {
  if (hidden || !card) {
    return (
      <div className="w-20 h-28 sm:w-24 sm:h-34 rounded-xl bg-gradient-to-br from-violet-900 to-[#0c1330] border-2 border-cyan-400/50 shadow-lg flex items-center justify-center">
        <div className="w-12 h-20 rounded-lg border border-dotted border-cyan-300/40 flex items-center justify-center font-display font-bold text-xs text-cyan-300">
          CV
        </div>
      </div>
    );
  }

  return (
    <div className="w-20 h-28 sm:w-24 sm:h-34 rounded-xl bg-gradient-to-br from-[#111936] to-[#080d22] border-2 border-amber-400/60 shadow-xl p-2.5 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1">
      <div className={`text-sm font-bold leading-none ${card.isRed ? 'text-rose-400' : 'text-cyan-300'}`}>
        {card.rank}
        <span className="block text-xs mt-0.5">{card.suit}</span>
      </div>
      <div className={`text-2xl self-center ${card.isRed ? 'text-rose-400' : 'text-amber-300'}`}>
        {card.suit}
      </div>
      <div className={`text-sm font-bold leading-none self-end rotate-180 ${card.isRed ? 'text-rose-400' : 'text-cyan-300'}`}>
        {card.rank}
      </div>
    </div>
  );
};

export const NeonBlackjackPage: React.FC = () => {
  const { currentPlayer, balance, deductWallet, creditWallet, recordGameOutcome, gameRecords, loginDemoPlayer } =
    useCasino();

  const [wager, setWager] = useState(50);
  const [deck, setDeck] = useState<PlayingCard[]>([]);
  const [playerHand, setPlayerHand] = useState<PlayingCard[]>([]);
  const [dealerHand, setDealerHand] = useState<PlayingCard[]>([]);
  const [phase, setPhase] = useState<'IDLE' | 'PLAYER_TURN' | 'DEALER_TURN' | 'SETTLED'>('IDLE');
  const [statusMessage, setStatusMessage] = useState('Choose your virtual wager and press Deal Hand.');
  const [outcomeTag, setOutcomeTag] = useState<'WIN' | 'LOSS' | 'PUSH' | null>(null);
  const [error, setError] = useState('');

  const recentHands = gameRecords.filter((r) => r.gameId === 'neon-blackjack').slice(0, 5);

  const settleHand = (finalPlayer: PlayingCard[], finalDealer: PlayingCard[], activeWager: number) => {
    const res = resolveBlackjackOutcome(finalPlayer, finalDealer, activeWager);
    setPhase('SETTLED');
    setOutcomeTag(res.outcome);
    setStatusMessage(res.message);

    if (res.payout > 0) {
      creditWallet(
        res.payout,
        'GAME_REWARD',
        `Neon Blackjack ${res.outcome === 'PUSH' ? 'Push Return' : 'Win'}`
      );
      if (res.outcome === 'WIN') {
        soundService.playWin();
        if (res.payout >= activeWager * 2.5) {
          confetti({ particleCount: 65, spread: 55, origin: { y: 0.65 } });
        }
      }
    } else {
      soundService.playLoss();
    }

    recordGameOutcome({
      gameId: 'neon-blackjack',
      gameName: 'Neon Blackjack',
      wager: activeWager,
      payout: res.payout,
      netProfit: res.payout - activeWager,
      outcome: res.outcome,
      summary: `Player ${calculateBlackjackScore(finalPlayer)} vs Dealer ${calculateBlackjackScore(finalDealer)}`,
    });
  };

  const handleDeal = () => {
    setError('');
    if (!currentPlayer) {
      setError('Sign in or load Demo Challenger first.');
      return;
    }
    const opKey = `bj-${Date.now()}`;
    const ded = deductWallet(wager, 'Neon Blackjack Entry', opKey);
    if (!ded.ok) {
      setError(ded.error || 'Insufficient virtual chips.');
      return;
    }

    soundService.playCard();
    const freshDeck = createShuffledDeck();
    const pHand = [freshDeck[0], freshDeck[2]];
    const dHand = [freshDeck[1], freshDeck[3]];
    const remaining = freshDeck.slice(4);

    setDeck(remaining);
    setPlayerHand(pHand);
    setDealerHand(dHand);
    setOutcomeTag(null);

    const pScore = calculateBlackjackScore(pHand);
    if (pScore === 21) {
      settleHand(pHand, dHand, wager);
    } else {
      setPhase('PLAYER_TURN');
      setStatusMessage('Your move: Hit for another card or Stand to challenge the dealer.');
    }
  };

  const handleHit = () => {
    if (phase !== 'PLAYER_TURN' || deck.length === 0) return;
    soundService.playCard();
    const nextCard = deck[0];
    const nextDeck = deck.slice(1);
    const nextHand = [...playerHand, nextCard];
    setDeck(nextDeck);
    setPlayerHand(nextHand);

    const score = calculateBlackjackScore(nextHand);
    if (score > 21) {
      settleHand(nextHand, dealerHand, wager);
    } else if (score === 21) {
      runDealerTurn(nextHand, dealerHand, nextDeck);
    }
  };

  const runDealerTurn = (finalPlayer: PlayingCard[], initialDealer: PlayingCard[], currentDeck: PlayingCard[]) => {
    setPhase('DEALER_TURN');
    let dHand = [...initialDealer];
    let dDeck = [...currentDeck];

    while (calculateBlackjackScore(dHand) < 17 && dDeck.length > 0) {
      dHand = [...dHand, dDeck[0]];
      dDeck = dDeck.slice(1);
    }

    setTimeout(() => {
      soundService.playCard();
      setDealerHand(dHand);
      setDeck(dDeck);
      settleHand(finalPlayer, dHand, wager);
    }, 480);
  };

  const handleStand = () => {
    if (phase !== 'PLAYER_TURN') return;
    runDealerTurn(playerHand, dealerHand, deck);
  };

  const playerScore = calculateBlackjackScore(playerHand);
  const dealerDisplayScore =
    phase === 'PLAYER_TURN' && dealerHand.length > 0
      ? calculateBlackjackScore([dealerHand[0]])
      : calculateBlackjackScore(dealerHand);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link to="/lobby" className="inline-flex items-center gap-1.5 text-sm text-cyan-300 hover:text-cyan-200">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Lobby</span>
        </Link>
        {!currentPlayer && (
          <button
            type="button"
            onClick={loginDemoPlayer}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-cyan-400 text-[#050816]"
          >
            Load Demo Account
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 cv-card rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-2xl text-white flex items-center gap-2">
                <Layers className="w-6 h-6 text-cyan-300" />
                <span>Neon Blackjack</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">Reach 21 or outscore the dealer without busting.</p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-amber-300">
              <Chip3D size={24} label="CV" />
              <span>Balance: {balance.toLocaleString()}</span>
            </div>
          </div>

          {/* Card Table */}
          <div className="rounded-2xl bg-[#070c1f] border border-dotted border-cyan-400/35 p-6 space-y-7">
            {/* Dealer Hand */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Dealer Hand</span>
                <span className="font-mono font-bold text-amber-300">
                  {dealerHand.length > 0 ? `Score: ${dealerDisplayScore}${phase === 'PLAYER_TURN' ? ' + ?' : ''}` : 'Waiting'}
                </span>
              </div>
              <div className="flex flex-wrap gap-3 min-h-[118px] items-center">
                {dealerHand.length === 0 ? (
                  <p className="text-xs text-slate-500">Dealer cards will appear here after dealing.</p>
                ) : (
                  dealerHand.map((card, i) => (
                    <PlayingCardView key={card.id} card={card} hidden={phase === 'PLAYER_TURN' && i === 1} />
                  ))
                )}
              </div>
            </div>

            <div className="border-t border-white/10" />

            {/* Player Hand */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Your Hand</span>
                <span className="font-mono font-bold text-cyan-300">
                  {playerHand.length > 0 ? `Score: ${playerScore}` : 'Waiting'}
                </span>
              </div>
              <div className="flex flex-wrap gap-3 min-h-[118px] items-center">
                {playerHand.length === 0 ? (
                  <p className="text-xs text-slate-500">Select a wager below and press Deal Hand.</p>
                ) : (
                  playerHand.map((card) => <PlayingCardView key={card.id} card={card} />)
                )}
              </div>
            </div>
          </div>

          {/* Status Message */}
          <div
            className={`rounded-xl p-3.5 border text-sm font-medium ${
              outcomeTag === 'WIN'
                ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                : outcomeTag === 'PUSH'
                ? 'bg-amber-500/15 border-amber-400/50 text-amber-200'
                : outcomeTag === 'LOSS'
                ? 'bg-rose-500/15 border-rose-400/50 text-rose-200'
                : 'bg-[#090e24] border-violet-500/30 text-slate-200'
            }`}
          >
            {statusMessage}
          </div>

          {error && (
            <div className="rounded-xl p-3 bg-rose-500/15 border border-rose-400/50 text-xs text-rose-200">
              {error}
            </div>
          )}

          {/* Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {WAGER_OPTIONS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  disabled={phase === 'PLAYER_TURN' || phase === 'DEALER_TURN'}
                  onClick={() => setWager(amt)}
                  className={`px-3.5 py-2 rounded-lg font-mono text-xs font-bold border transition-colors disabled:opacity-40 ${
                    wager === amt
                      ? 'bg-amber-400 text-[#050816] border-amber-300'
                      : 'bg-[#090e24] text-slate-200 border-violet-500/35'
                  }`}
                >
                  {amt}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {phase === 'PLAYER_TURN' ? (
                <>
                  <button
                    type="button"
                    onClick={handleHit}
                    className="px-6 py-2.5 rounded-xl font-semibold text-sm bg-cyan-400 text-[#050816] hover:bg-cyan-300"
                  >
                    Hit
                  </button>
                  <button
                    type="button"
                    onClick={handleStand}
                    className="px-6 py-2.5 rounded-xl font-semibold text-sm bg-amber-400 text-[#050816] hover:bg-amber-300"
                  >
                    Stand
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={phase === 'DEALER_TURN'}
                  onClick={handleDeal}
                  className="px-7 py-2.5 rounded-xl font-semibold text-sm bg-cyan-400 text-[#050816] hover:bg-cyan-300 disabled:opacity-50"
                >
                  {phase === 'SETTLED' ? `Deal Again (${wager} Chips)` : `Deal Hand (${wager} Chips)`}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Rules & Recent History */}
        <div className="lg:col-span-4 space-y-5">
          <div className="cv-card rounded-2xl p-5 space-y-3">
            <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-cyan-300" />
              <span>Blackjack Rules</span>
            </h3>
            <ul className="text-xs text-slate-300 space-y-2 list-disc pl-4 leading-relaxed">
              <li>Closest hand to 21 without exceeding 21 wins (2x payout).</li>
              <li>Natural 21 on your initial 2 cards pays 2.5x.</li>
              <li>Face cards count as 10; Aces count as 11 or 1 to prevent busting.</li>
              <li>Dealer draws until reaching at least 17. Ties return your wager.</li>
            </ul>
          </div>

          <div className="cv-card rounded-2xl p-5 space-y-3">
            <h3 className="font-display font-bold text-base text-white">Recent Hands</h3>
            {recentHands.length === 0 ? (
              <p className="text-xs text-slate-400">No hands played yet.</p>
            ) : (
              <div className="space-y-2">
                {recentHands.map((r) => (
                  <div key={r.id} className="flex items-center justify-between text-xs py-1.5 border-b border-white/5 last:border-0">
                    <span className="text-slate-300">{r.summary}</span>
                    <span className={`font-mono font-bold ${r.netProfit >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                      {r.netProfit >= 0 ? `+${r.netProfit}` : r.netProfit}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
