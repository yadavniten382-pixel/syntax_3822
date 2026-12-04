import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { ArrowLeft, BookOpen, Dices } from 'lucide-react';
import { useCasino } from '../../context/CasinoContext';
import { DiceBetType, DiceRollResult, playCyberDiceRound } from '../../services/gameEngines';
import { soundService } from '../../services/soundService';
import { Chip3D } from '../../components/Chip3D';

const WAGER_OPTIONS = [25, 50, 100, 250];

const PIP_LAYOUTS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

const DieFace3D: React.FC<{ value: number; rolling: boolean }> = ({ value, rolling }) => {
  const activePips = PIP_LAYOUTS[value] ?? PIP_LAYOUTS[1];
  return (
    <div className="perspective-900">
      <div
        className={`w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-br from-[#13204a] to-[#080d22] border-2 border-cyan-400/70 shadow-[0_14px_30px_rgba(34,211,238,0.22)] p-4 grid grid-cols-3 grid-rows-3 gap-1.5 transition-transform duration-300 ${
          rolling ? 'animate-dice-tumble' : ''
        }`}
      >
        {Array.from({ length: 9 }).map((_, idx) => (
          <div key={idx} className="flex items-center justify-center">
            {activePips.includes(idx) && (
              <span
                className={`w-3.5 h-3.5 rounded-full ${
                  value === 1 || value === 6
                    ? 'bg-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.75)]'
                    : 'bg-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.75)]'
                }`}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export const CyberDicePage: React.FC = () => {
  const { currentPlayer, balance, deductWallet, creditWallet, recordGameOutcome, gameRecords, loginDemoPlayer } =
    useCasino();

  const [betType, setBetType] = useState<DiceBetType>('HIGH');
  const [wager, setWager] = useState<number>(50);
  const [rolling, setRolling] = useState(false);
  const [dice, setDice] = useState<[number, number]>([4, 3]);
  const [lastResult, setLastResult] = useState<DiceRollResult | null>(null);
  const [error, setError] = useState('');

  const recentRolls = gameRecords.filter((r) => r.gameId === 'cyber-dice').slice(0, 6);

  const handleRoll = () => {
    setError('');
    if (!currentPlayer) {
      setError('Please sign in or load the Demo Challenger account first.');
      return;
    }
    if (rolling) return;

    const opKey = `dice-${Date.now()}`;
    const deduction = deductWallet(wager, `Cyber Dice Entry (${betType})`, opKey);
    if (!deduction.ok) {
      setError(deduction.error || 'Insufficient chips.');
      return;
    }

    soundService.playChip();
    setRolling(true);
    setLastResult(null);

    setTimeout(() => {
      const outcome = playCyberDiceRound(betType, wager);
      setDice([outcome.die1, outcome.die2]);
      setRolling(false);
      setLastResult(outcome);

      if (outcome.won && outcome.payout > 0) {
        creditWallet(outcome.payout, 'GAME_REWARD', `Cyber Dice Win (${betType} · Sum ${outcome.total})`);
        soundService.playWin();
        if (outcome.multiplier >= 5) {
          confetti({ particleCount: 70, spread: 60, origin: { y: 0.65 } });
        }
      } else {
        soundService.playLoss();
      }

      recordGameOutcome({
        gameId: 'cyber-dice',
        gameName: 'Cyber Dice',
        wager,
        payout: outcome.payout,
        netProfit: outcome.payout - wager,
        outcome: outcome.won ? 'WIN' : 'LOSS',
        summary: `Bet ${betType}, rolled ${outcome.die1} + ${outcome.die2} = ${outcome.total}`,
      });
    }, 750);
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
        {/* Main Game Table */}
        <div className="lg:col-span-8 cv-card rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-2xl text-white flex items-center gap-2">
                <Dices className="w-6 h-6 text-cyan-300" />
                <span>Cyber Dice Arena</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Pick Low (2–6), Exact (7), or High (8–12) and roll the dual 3D dice.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-amber-300">
              <Chip3D size={24} label="CV" />
              <span>Balance: {balance.toLocaleString()}</span>
            </div>
          </div>

          {/* 3D Dice Table Surface */}
          <div className="rounded-2xl bg-[#070c1f] border border-dotted border-cyan-400/35 py-10 px-4 flex flex-col items-center justify-center gap-6">
            <div className="flex items-center justify-center gap-6 sm:gap-10">
              <DieFace3D value={dice[0]} rolling={rolling} />
              <DieFace3D value={dice[1]} rolling={rolling} />
            </div>
            <div className="text-center">
              <p className="text-xs text-slate-400">Current Sum</p>
              <p className="font-mono text-3xl font-bold text-white tabular-nums mt-0.5">
                {rolling ? 'Rolling...' : dice[0] + dice[1]}
              </p>
            </div>
          </div>

          {/* Result Banner */}
          {lastResult && (
            <div
              className={`rounded-xl p-4 border text-sm font-medium ${
                lastResult.won
                  ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                  : 'bg-slate-800/70 border-slate-600/50 text-slate-200'
              }`}
            >
              {lastResult.message}
            </div>
          )}

          {error && (
            <div className="rounded-xl p-3 bg-rose-500/15 border border-rose-400/50 text-xs text-rose-200">
              {error}
            </div>
          )}

          {/* Bet Selection */}
          <div className="space-y-4">
            <div>
              <p className="text-xs font-medium text-slate-300 mb-2">1. Select Prediction</p>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'LOW' as DiceBetType, title: 'Low (2–6)', mult: '2x Payout' },
                  { id: 'EXACT' as DiceBetType, title: 'Exact (7)', mult: '5x Payout' },
                  { id: 'HIGH' as DiceBetType, title: 'High (8–12)', mult: '2x Payout' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setBetType(opt.id)}
                    className={`p-3.5 rounded-xl border text-center transition-colors ${
                      betType === opt.id
                        ? 'bg-cyan-400/15 border-cyan-400 text-white'
                        : 'bg-[#090e24] border-violet-500/30 text-slate-300 hover:border-violet-400/60'
                    }`}
                  >
                    <p className="font-display font-bold text-sm">{opt.title}</p>
                    <p className="text-xs text-amber-300 font-mono mt-0.5">{opt.mult}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-slate-300 mb-2">2. Virtual Chip Wager</p>
                <div className="flex flex-wrap gap-2">
                  {WAGER_OPTIONS.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setWager(amt)}
                      className={`px-3.5 py-2 rounded-lg font-mono text-xs font-bold border transition-colors ${
                        wager === amt
                          ? 'bg-amber-400 text-[#050816] border-amber-300'
                          : 'bg-[#090e24] text-slate-200 border-violet-500/35 hover:border-amber-400/50'
                      }`}
                    >
                      {amt}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                disabled={rolling}
                onClick={handleRoll}
                className="px-8 py-3 rounded-xl font-semibold text-sm bg-cyan-400 text-[#050816] hover:bg-cyan-300 disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                {rolling ? 'Rolling Dice...' : `Roll Dice (${wager} Chips)`}
              </button>
            </div>
          </div>
        </div>

        {/* Rules & Recent Roll History */}
        <div className="lg:col-span-4 space-y-5">
          <div className="cv-card rounded-2xl p-5 space-y-3">
            <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-cyan-300" />
              <span>Cyber Dice Rules</span>
            </h3>
            <ul className="text-xs text-slate-300 space-y-2 list-disc pl-4 leading-relaxed">
              <li>Low wins on totals 2 through 6 (pays 2x your virtual chip entry).</li>
              <li>Exact wins only when the two dice sum to 7 (pays 5x).</li>
              <li>High wins on totals 8 through 12 (pays 2x).</li>
              <li>Hitting Exact 7 also unlocks the Lucky Seven achievement badge.</li>
            </ul>
          </div>

          <div className="cv-card rounded-2xl p-5 space-y-3">
            <h3 className="font-display font-bold text-base text-white">Recent Roll History</h3>
            {recentRolls.length === 0 ? (
              <p className="text-xs text-slate-400">No Cyber Dice rounds played yet.</p>
            ) : (
              <div className="space-y-2">
                {recentRolls.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between text-xs py-1.5 border-b border-white/5 last:border-0"
                  >
                    <span className="text-slate-300 truncate pr-2">{r.summary}</span>
                    <span
                      className={`font-mono font-bold shrink-0 ${
                        r.netProfit >= 0 ? 'text-emerald-300' : 'text-rose-300'
                      }`}
                    >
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
