import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, Crown, History, LogOut, Wallet } from 'lucide-react';
import { useCasino } from '../context/CasinoContext';
import { ACHIEVEMENTS } from '../data/seedData';
import { AnimatedBalance } from '../components/Chip3D';
import { PlayerAvatar } from '../components/PlayerAvatar';

export const ProfilePage: React.FC = () => {
  const {
    currentPlayer,
    balance,
    transactions,
    gameRecords,
    unlockedAchievements,
    currentPlayerRank,
    bestWinStreak,
    logoutPlayer,
    loginDemoPlayer,
  } = useCasino();
  const navigate = useNavigate();

  if (!currentPlayer) {
    return (
      <div className="cv-card rounded-2xl p-8 text-center max-w-lg mx-auto space-y-4">
        <h2 className="font-display font-bold text-xl text-white">No Active Player Session</h2>
        <p className="text-xs text-slate-300">Sign in or load the Demo Challenger to view your wallet ledger and game history.</p>
        <button
          type="button"
          onClick={loginDemoPlayer}
          className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-cyan-400 text-[#050816]"
        >
          Load Demo Account
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Player Header */}
      <div className="cv-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <PlayerAvatar
            avatarId={currentPlayer.avatarId}
            name={currentPlayer.fullName}
            size="lg"
            ceoCrown={currentPlayer.ceoOutfitUnlocked}
          />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display font-bold text-2xl text-white">{currentPlayer.fullName}</h2>
              {currentPlayer.employeeOfTheMonth && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300">
                  <Crown className="w-4 h-4" />
                  Employee of the Month
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              @{currentPlayer.username} · {currentPlayer.email} · {currentPlayer.department}
            </p>
            <p className="text-xs font-mono text-cyan-300 mt-1">
              Casino ID: {currentPlayer.casinoId} · Rank #{currentPlayerRank} · Best Win Streak: {bestWinStreak}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#090e24] border border-amber-400/45 px-4 py-2.5 text-right">
            <p className="text-[11px] text-slate-400">Virtual Chips</p>
            <AnimatedBalance value={balance} className="text-xl font-bold text-amber-300" />
          </div>
          <button
            type="button"
            onClick={() => {
              logoutPlayer();
              navigate('/');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold border border-rose-400/45 text-rose-200 hover:bg-rose-500/15"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Achievements Summary */}
      <div className="cv-card rounded-2xl p-5 space-y-3">
        <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
          <Award className="w-4 h-4 text-amber-300" />
          <span>Unlocked Achievements ({unlockedAchievements.length}/{ACHIEVEMENTS.length})</span>
        </h3>
        <div className="flex flex-wrap gap-2">
          {ACHIEVEMENTS.map((a) => {
            const has = unlockedAchievements.includes(a.id);
            return (
              <span
                key={a.id}
                className={`px-3 py-1.5 rounded-lg text-xs border ${
                  has
                    ? 'bg-amber-500/15 border-amber-400/50 text-amber-200'
                    : 'bg-[#090e24] border-slate-800 text-slate-500'
                }`}
              >
                {a.title}
              </span>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Game History */}
        <div className="cv-card rounded-2xl p-5 space-y-3">
          <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
            <History className="w-4 h-4 text-cyan-300" />
            <span>Game History ({gameRecords.length})</span>
          </h3>
          {gameRecords.length === 0 ? (
            <p className="text-xs text-slate-400">No games played yet.</p>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {gameRecords.map((g) => (
                <div
                  key={g.id}
                  className="rounded-xl bg-[#090e24] border border-violet-500/20 p-3 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-white">
                      {g.gameName} · <span className="text-cyan-300">{g.outcome}</span>
                    </p>
                    <p className="text-slate-400 truncate">{g.summary}</p>
                  </div>
                  <div className="text-right font-mono shrink-0">
                    <p className={g.netProfit >= 0 ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
                      {g.netProfit >= 0 ? `+${g.netProfit}` : g.netProfit}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {new Date(g.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Centralized Wallet Transaction Ledger */}
        <div className="cv-card rounded-2xl p-5 space-y-3">
          <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
            <Wallet className="w-4 h-4 text-amber-300" />
            <span>Virtual Wallet Transaction Ledger ({transactions.length})</span>
          </h3>
          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="rounded-xl bg-[#090e24] border border-violet-500/20 p-3 flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-white truncate">{tx.reason}</p>
                  <p className="text-[11px] font-mono text-slate-400">
                    {tx.id} · {tx.previousBalance} → {tx.newBalance}
                  </p>
                </div>
                <span
                  className={`font-mono font-bold shrink-0 tabular-nums ${
                    tx.amount >= 0 ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {tx.amount >= 0 ? `+${tx.amount}` : tx.amount}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
