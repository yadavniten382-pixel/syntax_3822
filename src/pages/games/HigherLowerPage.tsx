import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { ArrowDown, ArrowLeft, ArrowUp, BookOpen, TrendingUp } from 'lucide-react';
import { useCasino } from '../../context/CasinoContext';
import {
  createShuffledDeck,
  evaluateHiLoGuess,
  getHiLoMultiplier,
  HiLoGuess,
  PlayingCard,
} from '../../services/gameEngines';
import { soundService } from '../../services/soundService';
import { Chip3D } from '../../components/Chip3D';

const WAGER_OPTIONS = [25, 50, 100, 200];

export const HigherLowerPage: React.FC = () => {
  const { currentPlayer, balance, deductWallet, creditWallet, recordGameOutcome, loginDemoPlayer } = useCasino();

  const [wager, setWager] = useState(25);
  const [activeWager, setActiveWager] = useState(0);
  const [deck, setDeck] = useState<PlayingCard[]>([]);
  const [currentCard, setCurrentCard] = useState<PlayingCard | null>(null);
  const [previousCard, setPreviousCard] = useState<PlayingCard | null>(null);
  const [streak, setStreak] = useState(0);
  const [inRound, setInRound] = useState(false);
  const [message, setMessage] = useState('Start a streak by entering chips and predicting the next card.');
  const [flipping, setFlipping] = useState(false);
  const [error, setError] = useState('');

  const multiplier = getHiLoMultiplier(streak);
  const potentialPayout = Math.floor(activeWager * multiplier);

  const handleStartRound = () => {
    setError('');
    if (!currentPlayer) {
      setError('Sign in or load Demo Challenger first.');
      return;
    }
    const ded = deductWallet(wager, 'Higher or Lower Entry', `hilo-${Date.now()}`);
    if (!ded.ok) {
      setError(ded.error || 'Insufficient virtual chips.');
      return;
    }

    soundService.playCard();
    const freshDeck = createShuffledDeck();
    setCurrentCard(freshDeck[0]);
    setPreviousCard(null);
    setDeck(freshDeck.slice(1));
    setActiveWager(wager);
    setStreak(0);
    setInRound(true);
    setMessage('Will the next card be Higher or Lower? (Ace = 14 high, 2 = low)');
  };

  const handleGuess = (guess: HiLoGuess) => {
    if (!inRound || !currentCard || deck.length === 0 || flipping) return;
    setFlipping(true);
    soundService.playCard();

    setTimeout(() => {
      const nextCard = deck[0];
      const nextDeck = deck.slice(1);
      const evaluation = evaluateHiLoGuess(currentCard, nextCard, guess);

      setPreviousCard(currentCard);
      setCurrentCard(nextCard);
      setDeck(nextDeck);
      setFlipping(false);

      if (evaluation.tie) {
        setMessage(`Tie! Both cards are ${nextCard.rank}. Streak preserved at ${streak}.`);
        return;
      }

      if (evaluation.correct) {
        const nextStreak = streak + 1;
        const nextMult = getHiLoMultiplier(nextStreak);
        setStreak(nextStreak);
        soundService.playWin();
        setMessage(
          `Correct! ${nextCard.rank}${nextCard.suit} beats your call. Streak: ${nextStreak} (${nextMult}x). Cash out or keep pushing!`
        );
      } else {
        setInRound(false);
        soundService.playLoss();
        setMessage(
          `Missed! ${nextCard.rank}${nextCard.suit} broke your ${streak}-card streak. Wager lost.`
        );
        recordGameOutcome({
          gameId: 'higher-lower',
          gameName: 'Higher or Lower',
          wager: activeWager,
          payout: 0,
          netProfit: -activeWager,
          outcome: 'LOSS',
          summary: `Ended at streak ${streak} (${nextCard.rank}${nextCard.suit})`,
        });
      }
    }, 320);
  };

  const handleCashOut = () => {
    if (!inRound || streak === 0) return;
    const payout = Math.floor(activeWager * getHiLoMultiplier(streak));
    creditWallet(payout, 'GAME_REWARD', `Higher or Lower Cash Out (${streak} Streak)`);
    soundService.playWin();
    if (streak >= 3) {
      confetti({ particleCount: 60, spread: 55, origin: { y: 0.65 } });
    }
    setInRound(false);
    setMessage(`Cashed out ${payout.toLocaleString()} virtual chips on a ${streak}-card streak!`);
    recordGameOutcome({
      gameId: 'higher-lower',
      gameName: 'Higher or Lower',
      wager: activeWager,
      payout,
      netProfit: payout - activeWager,
      outcome: 'WIN',
      summary: `Cashed out ${streak} streak at ${getHiLoMultiplier(streak)}x`,
    });
  };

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
                <TrendingUp className="w-6 h-6 text-cyan-300" />
                <span>Higher or Lower</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">Chain consecutive predictions to multiply your pot.</p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-amber-300">
              <Chip3D size={24} label="CV" />
              <span>Balance: {balance.toLocaleString()}</span>
            </div>
          </div>

          {/* Card Display & Streak */}
          <div className="rounded-2xl bg-[#070c1f] border border-dotted border-violet-400/40 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-around gap-6">
            <div className="flex items-center gap-6">
              {previousCard && (
                <div className="text-center opacity-60">
                  <p className="text-[11px] text-slate-400 mb-1.5">Previous</p>
                  <div className="w-20 h-28 rounded-xl bg-[#0f1738] border border-slate-600 flex flex-col items-center justify-center">
                    <span className={`text-xl font-bold ${previousCard.isRed ? 'text-rose-400' : 'text-cyan-300'}`}>
                      {previousCard.rank}
                    </span>
                    <span className={`text-xl ${previousCard.isRed ? 'text-rose-400' : 'text-cyan-300'}`}>
                      {previousCard.suit}
                    </span>
                  </div>
                </div>
              )}

              <div className="text-center perspective-900">
                <p className="text-xs text-cyan-300 mb-2 font-medium">Active Card</p>
                {currentCard ? (
                  <div
                    className={`w-28 h-40 rounded-2xl bg-gradient-to-br from-[#131e46] to-[#080d22] border-2 border-amber-400/75 shadow-[0_14px_30px_rgba(245,158,11,0.2)] p-3 flex flex-col justify-between transition-transform duration-300 ${
                      flipping ? 'scale-95 [transform:rotateY(90deg)]' : ''
                    }`}
                  >
                    <div className={`text-lg font-bold leading-none text-left ${currentCard.isRed ? 'text-rose-400' : 'text-cyan-300'}`}>
                      {currentCard.rank}
                      <span className="block text-sm">{currentCard.suit}</span>
                    </div>
                    <div className={`text-4xl self-center ${currentCard.isRed ? 'text-rose-400' : 'text-amber-300'}`}>
                      {currentCard.suit}
                    </div>
                    <div className={`text-lg font-bold leading-none self-end rotate-180 ${currentCard.isRed ? 'text-rose-400' : 'text-cyan-300'}`}>
                      {currentCard.rank}
                    </div>
                  </div>
                ) : (
                  <div className="w-28 h-40 rounded-2xl border-2 border-dotted border-violet-400/50 bg-[#0b1129] flex items-center justify-center text-xs text-slate-400 px-3">
                    Press Start Round
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-1 gap-3 w-full sm:w-44">
              <div className="rounded-xl bg-[#0d1430] p-3 border border-violet-500/25">
                <p className="text-xs text-slate-400">Current Streak</p>
                <p className="font-mono text-2xl font-bold text-cyan-300 tabular-nums">{streak}</p>
              </div>
              <div className="rounded-xl bg-[#0d1430] p-3 border border-amber-400/35">
                <p className="text-xs text-slate-400">Multiplier</p>
                <p className="font-mono text-2xl font-bold text-amber-300 tabular-nums">{multiplier}x</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl p-3.5 bg-[#090e24] border border-violet-500/30 text-sm text-slate-200">
            {message}
          </div>

          {error && (
            <div className="rounded-xl p-3 bg-rose-500/15 border border-rose-400/50 text-xs text-rose-200">
              {error}
            </div>
          )}

          {inRound ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={flipping}
                  onClick={() => handleGuess('HIGHER')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-cyan-400 text-[#050816] hover:bg-cyan-300"
                >
                  <ArrowUp className="w-4 h-4" />
                  <span>Higher</span>
                </button>
                <button
                  type="button"
                  disabled={flipping}
                  onClick={() => handleGuess('LOWER')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-violet-500 text-white hover:bg-violet-400"
                >
                  <ArrowDown className="w-4 h-4" />
                  <span>Lower</span>
                </button>
              </div>

              <button
                type="button"
                disabled={streak === 0}
                onClick={handleCashOut}
                className="px-6 py-3 rounded-xl font-semibold text-sm bg-amber-400 text-[#050816] hover:bg-amber-300 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Cash Out ({potentialPayout.toLocaleString()} Chips)
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {WAGER_OPTIONS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setWager(amt)}
                    className={`px-3.5 py-2 rounded-lg font-mono text-xs font-bold border ${
                      wager === amt
                        ? 'bg-amber-400 text-[#050816] border-amber-300'
                        : 'bg-[#090e24] text-slate-200 border-violet-500/35'
                    }`}
                  >
                    {amt}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleStartRound}
                className="px-7 py-3 rounded-xl font-semibold text-sm bg-cyan-400 text-[#050816] hover:bg-cyan-300"
              >
                Start Round ({wager} Chips)
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 cv-card rounded-2xl p-5 space-y-3 h-fit">
          <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-cyan-300" />
            <span>Higher or Lower Rules</span>
          </h3>
          <ul className="text-xs text-slate-300 space-y-2 list-disc pl-4 leading-relaxed">
            <li>Card rank order: 2 (lowest) up to King (13) and Ace (14, highest).</li>
            <li>Each correct guess adds +0.45x to your payout multiplier.</li>
            <li>You can Cash Out after 1 or more correct predictions to lock in your virtual chips.</li>
            <li>Matching card ranks count as a tie and keep your current streak intact.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
