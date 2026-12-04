import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { ArrowLeft, BookOpen, Disc } from 'lucide-react';
import { useCasino } from '../../context/CasinoContext';
import {
  getRouletteColor,
  ROULETTE_WHEEL_ORDER,
  RouletteBet,
  RouletteColor,
  RouletteSpinResult,
  spinQuantumRoulette,
} from '../../services/gameEngines';
import { soundService } from '../../services/soundService';
import { Chip3D } from '../../components/Chip3D';

const WAGER_OPTIONS = [25, 50, 100, 200];

export const QuantumRoulettePage: React.FC = () => {
  const { currentPlayer, balance, deductWallet, creditWallet, recordGameOutcome, gameRecords, loginDemoPlayer } =
    useCasino();

  const [betMode, setBetMode] = useState<'COLOR' | 'NUMBER'>('COLOR');
  const [selectedColor, setSelectedColor] = useState<RouletteColor>('RED');
  const [selectedNumber, setSelectedNumber] = useState<number>(7);
  const [wager, setWager] = useState(50);
  const [spinning, setSpinning] = useState(false);
  const [wheelAngle, setWheelAngle] = useState(0);
  const [lastSpin, setLastSpin] = useState<RouletteSpinResult | null>(null);
  const [error, setError] = useState('');

  const recentSpins = gameRecords.filter((r) => r.gameId === 'quantum-roulette').slice(0, 6);

  const handleSpin = () => {
    setError('');
    if (!currentPlayer) {
      setError('Sign in or load Demo Challenger first.');
      return;
    }
    if (spinning) return;

    const bet: RouletteBet =
      betMode === 'COLOR'
        ? { type: 'COLOR', colorValue: selectedColor }
        : { type: 'NUMBER', numberValue: selectedNumber };

    const reason =
      betMode === 'COLOR' ? `Quantum Roulette (${selectedColor})` : `Quantum Roulette (#${selectedNumber})`;
    const ded = deductWallet(wager, reason, `roul-${Date.now()}`);
    if (!ded.ok) {
      setError(ded.error || 'Insufficient virtual chips.');
      return;
    }

    soundService.playChip();
    setSpinning(true);
    setLastSpin(null);

    const result = spinQuantumRoulette(bet, wager);
    const slotIdx = ROULETTE_WHEEL_ORDER.indexOf(result.winningNumber);
    const sliceDeg = 360 / ROULETTE_WHEEL_ORDER.length;
    const targetOffset = 360 - slotIdx * sliceDeg;
    setWheelAngle((prev) => prev + 1440 + (targetOffset - (prev % 360)));

    setTimeout(() => {
      setSpinning(false);
      setLastSpin(result);

      if (result.won && result.payout > 0) {
        creditWallet(result.payout, 'GAME_REWARD', `Quantum Roulette Win (#${result.winningNumber})`);
        soundService.playWin();
        if (result.payout >= wager * 10) {
          confetti({ particleCount: 75, spread: 60, origin: { y: 0.65 } });
        }
      } else {
        soundService.playLoss();
      }

      recordGameOutcome({
        gameId: 'quantum-roulette',
        gameName: 'Quantum Roulette',
        wager,
        payout: result.payout,
        netProfit: result.payout - wager,
        outcome: result.won ? 'WIN' : 'LOSS',
        summary: `Picked ${betMode === 'COLOR' ? selectedColor : `#${selectedNumber}`}, landed ${result.winningNumber} (${result.winningColor})`,
      });
    }, 1900);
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
                <Disc className="w-6 h-6 text-amber-300" />
                <span>Quantum Roulette</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">Choose a Color or Straight Number and spin the 3D wheel.</p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-amber-300">
              <Chip3D size={24} label="CV" />
              <span>Balance: {balance.toLocaleString()}</span>
            </div>
          </div>

          {/* 3D Animated Roulette Wheel */}
          <div className="rounded-2xl bg-[#070c1f] border border-dotted border-amber-400/40 py-8 px-4 flex flex-col sm:flex-row items-center justify-around gap-6">
            <div className="relative w-52 h-52 sm:w-60 sm:h-60 flex items-center justify-center">
              {/* Top Pointer */}
              <div className="absolute -top-2.5 z-20 w-0 h-0 border-l-[9px] border-r-[9px] border-t-[16px] border-l-transparent border-r-transparent border-t-amber-300 drop-shadow" />

              {/* Rotating Wheel */}
              <div
                className="w-full h-full rounded-full border-4 border-amber-400 shadow-[0_0_32px_rgba(245,158,11,0.25)] relative transition-transform ease-[cubic-bezier(0.12,0.8,0.18,1)]"
                style={{
                  transform: `rotate(${wheelAngle}deg)`,
                  transitionDuration: spinning ? '1850ms' : '0ms',
                  background:
                    'conic-gradient(#10b981 0deg 9.7deg, #dc2626 9.7deg 19.4deg, #0f172a 19.4deg 29.1deg, #dc2626 29.1deg 38.8deg, #0f172a 38.8deg 48.5deg, #dc2626 48.5deg 58.2deg, #0f172a 58.2deg 68deg, #dc2626 68deg 77.7deg, #0f172a 77.7deg 87.4deg, #dc2626 87.4deg 97.2deg, #0f172a 97.2deg 107deg, #dc2626 107deg 116.7deg, #0f172a 116.7deg 126.4deg, #dc2626 126.4deg 136.2deg, #0f172a 136.2deg 145.9deg, #dc2626 145.9deg 155.6deg, #0f172a 155.6deg 165.4deg, #dc2626 165.4deg 175.1deg, #0f172a 175.1deg 184.8deg, #dc2626 184.8deg 194.5deg, #0f172a 194.5deg 204.3deg, #dc2626 204.3deg 214deg, #0f172a 214deg 223.7deg, #dc2626 223.7deg 233.5deg, #0f172a 233.5deg 243.2deg, #dc2626 243.2deg 252.9deg, #0f172a 252.9deg 262.7deg, #dc2626 262.7deg 272.4deg, #0f172a 272.4deg 282.1deg, #dc2626 282.1deg 291.8deg, #0f172a 291.8deg 301.6deg, #dc2626 301.6deg 311.3deg, #0f172a 311.3deg 321deg, #dc2626 321deg 330.8deg, #0f172a 330.8deg 340.5deg, #dc2626 340.5deg 350.2deg, #0f172a 350.2deg 360deg)',
                }}
              >
                <div className="absolute inset-7 rounded-full bg-[#090e24] border-2 border-amber-300/70 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-300 to-amber-600 flex items-center justify-center shadow-inner">
                    <span className="font-mono font-bold text-lg text-[#050816]">
                      {spinning ? '•••' : lastSpin ? lastSpin.winningNumber : 'QR'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-center sm:text-left space-y-2">
              <p className="text-xs text-slate-400">Latest Pocket Result</p>
              {lastSpin ? (
                <div>
                  <p className="font-mono text-4xl font-bold text-white tabular-nums">
                    #{lastSpin.winningNumber}{' '}
                    <span
                      className={`text-lg ${
                        lastSpin.winningColor === 'RED'
                          ? 'text-rose-400'
                          : lastSpin.winningColor === 'GREEN'
                          ? 'text-emerald-400'
                          : 'text-slate-300'
                      }`}
                    >
                      {lastSpin.winningColor}
                    </span>
                  </p>
                  <p className={`text-xs mt-1 ${lastSpin.won ? 'text-emerald-300' : 'text-slate-400'}`}>
                    {lastSpin.message}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-slate-300">
                  {spinning ? 'Quantum ball spinning...' : 'Place a color or number wager to spin.'}
                </p>
              )}
            </div>
          </div>

          {error && (
            <div className="rounded-xl p-3 bg-rose-500/15 border border-rose-400/50 text-xs text-rose-200">
              {error}
            </div>
          )}

          {/* Bet Mode Toggle */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setBetMode('COLOR')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold border ${
                  betMode === 'COLOR'
                    ? 'bg-cyan-400/20 border-cyan-400 text-cyan-200'
                    : 'bg-[#090e24] border-violet-500/30 text-slate-300'
                }`}
              >
                Color Bet (2x / 14x)
              </button>
              <button
                type="button"
                onClick={() => setBetMode('NUMBER')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold border ${
                  betMode === 'NUMBER'
                    ? 'bg-cyan-400/20 border-cyan-400 text-cyan-200'
                    : 'bg-[#090e24] border-violet-500/30 text-slate-300'
                }`}
              >
                Straight Number 0–36 (18x)
              </button>
            </div>

            {betMode === 'COLOR' ? (
              <div className="grid grid-cols-3 gap-3">
                {(['RED', 'BLACK', 'GREEN'] as RouletteColor[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    className={`py-3 rounded-xl border font-semibold text-sm transition-colors ${
                      selectedColor === c ? 'ring-2 ring-cyan-400' : ''
                    } ${
                      c === 'RED'
                        ? 'bg-rose-600/30 border-rose-400/50 text-rose-200'
                        : c === 'BLACK'
                        ? 'bg-slate-800/80 border-slate-500/50 text-slate-100'
                        : 'bg-emerald-600/30 border-emerald-400/50 text-emerald-200'
                    }`}
                  >
                    {c} {c === 'GREEN' ? '(0 · 14x)' : '(2x)'}
                  </button>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-7 sm:grid-cols-10 gap-1.5">
                {Array.from({ length: 37 }).map((_, num) => {
                  const col = getRouletteColor(num);
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setSelectedNumber(num)}
                      className={`py-2 rounded-lg font-mono text-xs font-bold border transition-colors ${
                        selectedNumber === num ? 'ring-2 ring-cyan-400 border-cyan-300' : 'border-white/10'
                      } ${
                        col === 'GREEN'
                          ? 'bg-emerald-600/40 text-emerald-200'
                          : col === 'RED'
                          ? 'bg-rose-600/35 text-rose-100'
                          : 'bg-slate-800 text-slate-100'
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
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
                disabled={spinning}
                onClick={handleSpin}
                className="px-7 py-3 rounded-xl font-semibold text-sm bg-cyan-400 text-[#050816] hover:bg-cyan-300 disabled:opacity-50"
              >
                {spinning ? 'Spinning Wheel...' : `Spin Wheel (${wager} Chips)`}
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-5">
          <div className="cv-card rounded-2xl p-5 space-y-3">
            <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-cyan-300" />
              <span>Quantum Roulette Rules</span>
            </h3>
            <ul className="text-xs text-slate-300 space-y-2 list-disc pl-4 leading-relaxed">
              <li>Red and Black color bets pay 2x your virtual chip entry.</li>
              <li>Green (0) color bet pays 14x.</li>
              <li>Straight single-number bets (0–36) pay 18x on a direct match.</li>
            </ul>
          </div>

          <div className="cv-card rounded-2xl p-5 space-y-3">
            <h3 className="font-display font-bold text-base text-white">Recent Spins</h3>
            {recentSpins.length === 0 ? (
              <p className="text-xs text-slate-400">No spins recorded yet.</p>
            ) : (
              <div className="space-y-2">
                {recentSpins.map((r) => (
                  <div key={r.id} className="flex items-center justify-between text-xs py-1.5 border-b border-white/5 last:border-0">
                    <span className="text-slate-300 truncate pr-2">{r.summary}</span>
                    <span className={`font-mono font-bold shrink-0 ${r.netProfit >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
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
