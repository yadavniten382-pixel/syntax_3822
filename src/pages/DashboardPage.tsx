import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Award, Briefcase, Crown, Dices, Flame, Trophy } from 'lucide-react';
import { useCasino } from '../context/CasinoContext';
import { AnimatedBalance, Chip3D } from '../components/Chip3D';
import { GameArtwork } from '../components/GameArtwork';
import { Mascot3D } from '../components/Mascot3D';
import { PlayerAvatar } from '../components/PlayerAvatar';

export const DashboardPage: React.FC = () => {
  const {
    currentPlayer,
    balance,
    gameRecords,
    transactions,
    tables,
    missions,
    missionProgressList,
    hypeFeed,
    leaderboardEntries,
    currentPlayerRank,
    currentWinStreak,
    mascotMood,
    mascotMessage,
    hireOrFireStats,
    loginDemoPlayer,
  } = useCasino();
  const navigate = useNavigate();

  if (!currentPlayer) {
    return (
      <div className="cv-card rounded-2xl p-8 text-center max-w-xl mx-auto my-8 space-y-4">
        <Mascot3D mood="happy" size="md" />
        <h2 className="font-display font-bold text-2xl text-white">Sign In to Access Your Arena Dashboard</h2>
        <p className="text-sm text-slate-300">
          Create a Casino ID to receive 1,000 virtual chips or jump straight in with our Demo Challenger account.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={loginDemoPlayer}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-cyan-400 text-[#050816] hover:bg-cyan-300"
          >
            Enter as Demo Challenger
          </button>
          <Link
            to="/register"
            className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-violet-400/50 text-white hover:bg-white/5"
          >
            Register New Account
          </Link>
        </div>
      </div>
    );
  }

  const wins = gameRecords.filter((g) => g.outcome === 'WIN').length;
  const winRate = gameRecords.length > 0 ? Math.round((wins / gameRecords.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Welcome & Mascot Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 cv-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <PlayerAvatar
              avatarId={currentPlayer.avatarId}
              name={currentPlayer.fullName}
              size="lg"
              ceoCrown={currentPlayer.ceoOutfitUnlocked}
            />
            <div className="min-w-0">
              <p className="text-xs font-medium text-cyan-300">
                Casino ID {currentPlayer.casinoId} · {currentPlayer.department}
              </p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white truncate mt-0.5">
                Welcome back, {currentPlayer.fullName}
              </h2>
              <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-300">
                {currentPlayer.employeeOfTheMonth && (
                  <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                    <Crown className="w-3.5 h-3.5" />
                    Employee of the Month · CEO Outfit Active
                  </span>
                )}
                {currentWinStreak >= 2 && (
                  <span className="inline-flex items-center gap-1 text-orange-300 font-semibold">
                    <Flame className="w-3.5 h-3.5" />
                    {currentWinStreak} Win Streak
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-[#090e23] border border-dotted border-amber-400/50 rounded-xl px-4 py-3 shrink-0">
            <Chip3D size={40} label="CV" spinning />
            <div>
              <p className="text-xs text-slate-400">Virtual Wallet</p>
              <AnimatedBalance value={balance} className="text-2xl font-bold text-amber-300" />
            </div>
          </div>
        </div>

        {/* Current Mascot Mood Card */}
        <Link
          to="/mood-swings"
          className="lg:col-span-4 cv-card-cyan rounded-2xl p-5 flex items-center gap-4 hover:border-cyan-300 transition-colors"
        >
          <Mascot3D
            mood={mascotMood}
            ceoOutfit={currentPlayer.ceoOutfitUnlocked}
            size="md"
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs text-cyan-300 font-medium capitalize">
              Mascot Mood: {mascotMood.replace('_', ' ')}
            </p>
            <p className="text-sm font-semibold text-white mt-0.5 line-clamp-2">{mascotMessage}</p>
            <p className="text-xs text-slate-400 mt-1.5">Open Mood Studio →</p>
          </div>
        </Link>
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="cv-card rounded-xl p-4">
          <p className="text-xs text-slate-400">Games Played</p>
          <p className="font-mono text-2xl font-bold text-white mt-1 tabular-nums">{gameRecords.length}</p>
        </div>
        <div className="cv-card rounded-xl p-4">
          <p className="text-xs text-slate-400">Total Wins</p>
          <p className="font-mono text-2xl font-bold text-emerald-300 mt-1 tabular-nums">{wins}</p>
        </div>
        <div className="cv-card rounded-xl p-4">
          <p className="text-xs text-slate-400">Win Rate</p>
          <p className="font-mono text-2xl font-bold text-cyan-300 mt-1 tabular-nums">{winRate}%</p>
        </div>
        <div className="cv-card rounded-xl p-4">
          <p className="text-xs text-slate-400">Current Arena Rank</p>
          <p className="font-mono text-2xl font-bold text-amber-300 mt-1 tabular-nums">
            #{currentPlayerRank || '—'}
          </p>
        </div>
      </div>

      {/* Quick Play & Surprise Challenge Callout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 cv-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
              <Dices className="w-5 h-5 text-cyan-300" />
              <span>Quick Play & Featured Tables</span>
            </h3>
            <Link to="/lobby" className="text-xs font-semibold text-cyan-300 hover:text-cyan-200">
              All Tables →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {tables.map((t) => (
              <div
                key={t.id}
                className="rounded-xl bg-[#090e24] border border-violet-500/25 overflow-hidden flex items-center gap-3.5 p-2.5"
              >
                <GameArtwork src={t.imagePath} alt={t.name} className="w-20 h-20 rounded-lg shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-display font-semibold text-sm text-white truncate">{t.name}</h4>
                    <span className="text-[11px] font-mono text-slate-400 shrink-0">{t.entryFee}c</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">{t.description}</p>
                  <button
                    type="button"
                    onClick={() => navigate(`/games/${t.gameId}`)}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
                  >
                    <span>Play Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Hire or Fire Organizer Challenge Card */}
        <div className="lg:col-span-4 cv-card-gold rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-300">Organizer Challenge</span>
              <Briefcase className="w-4 h-4 text-amber-300" />
            </div>
            <h3 className="font-display font-bold text-xl text-white mt-2">
              Hire or Fire — Interview Showdown
            </h3>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">
              Face VaultX’s Mr. Ledger in a timed verbal duel. Win to unlock the Employee of the Month badge and Chipper’s CEO Outfit.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-[#0c1026] p-2.5 border border-amber-400/25">
                <p className="text-slate-400">Record</p>
                <p className="font-mono font-bold text-white mt-0.5">
                  {hireOrFireStats.wins}W / {hireOrFireStats.losses}L
                </p>
              </div>
              <div className="rounded-lg bg-[#0c1026] p-2.5 border border-amber-400/25">
                <p className="text-slate-400">Best Score</p>
                <p className="font-mono font-bold text-amber-300 mt-0.5">{hireOrFireStats.bestScore}</p>
              </div>
            </div>
          </div>

          <Link
            to="/hire-or-fire"
            className="w-full text-center py-2.5 px-4 rounded-xl text-sm font-semibold bg-amber-400 text-[#050816] hover:bg-amber-300 transition-colors"
          >
            Enter Interview Arena
          </Link>
        </div>
      </div>

      {/* Bottom 3-Column Strip: Active Missions, Live Hype Feed, Recent Activity + Leaderboard Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Active Bounty Missions */}
        <div className="cv-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-300" />
              <span>Active Bounty Missions</span>
            </h3>
            <Link to="/missions" className="text-xs text-cyan-300 hover:text-cyan-200">
              Manage
            </Link>
          </div>
          <div className="space-y-2.5">
            {missions.slice(0, 4).map((m) => {
              const prog = missionProgressList.find((p) => p.missionId === m.id);
              const pct = prog ? Math.round((prog.current / m.target) * 100) : 0;
              return (
                <div key={m.id} className="rounded-xl bg-[#090e24] p-3 border border-violet-500/20">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white truncate">{m.title}</span>
                    <span className="font-mono text-amber-300 shrink-0">+{m.reward}</span>
                  </div>
                  <div className="mt-2 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-cyan-400 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 font-mono">
                    {prog?.current ?? 0}/{m.target} {prog?.claimed ? '· Claimed' : prog?.completed ? '· Ready to Claim' : ''}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Chip Activity & Live Hype Feed */}
        <div className="cv-card rounded-2xl p-5 space-y-4">
          <div>
            <h3 className="font-display font-bold text-base text-white">Recent Chip Activity</h3>
            <div className="mt-2.5 space-y-2">
              {transactions.slice(0, 4).map((tx) => (
                <div key={tx.id} className="flex items-center justify-between text-xs py-1.5 border-b border-white/5 last:border-0">
                  <span className="text-slate-300 truncate pr-3">{tx.reason}</span>
                  <span
                    className={`font-mono font-semibold shrink-0 tabular-nums ${
                      tx.amount >= 0 ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {tx.amount >= 0 ? `+${tx.amount}` : tx.amount}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-violet-500/20">
            <div className="flex items-center justify-between">
              <h4 className="font-display font-semibold text-sm text-white">Live Hype Feed</h4>
              <span className="text-[11px] text-slate-400">Demo Arena Feed</span>
            </div>
            <div className="mt-2 space-y-2">
              {hypeFeed.slice(0, 3).map((item) => (
                <div key={item.id} className="text-xs text-slate-300">
                  <span className="font-semibold text-cyan-300">{item.actor}</span>{' '}
                  <span>{item.action}</span>{' '}
                  <span className="text-slate-500">· {item.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Leaderboard Preview */}
        <div className="cv-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-300" />
              <span>Leaderboard Preview</span>
            </h3>
            <Link to="/leaderboard" className="text-xs text-cyan-300 hover:text-cyan-200">
              Full Ranks
            </Link>
          </div>
          <div className="space-y-2.5">
            {leaderboardEntries.slice(0, 5).map((entry, idx) => (
              <div
                key={entry.id}
                className={`flex items-center justify-between rounded-xl px-3 py-2 border ${
                  entry.isCurrentUser
                    ? 'bg-cyan-500/10 border-cyan-400/50'
                    : 'bg-[#090e24] border-violet-500/20'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono text-xs font-bold text-slate-400 w-5">#{idx + 1}</span>
                  <PlayerAvatar avatarId={entry.avatarId} name={entry.name} size="sm" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate">
                      {entry.name} {entry.isCurrentUser ? '(You)' : ''}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {entry.department} {entry.isDemo ? '· Demo' : ''}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-amber-300 tabular-nums shrink-0">
                  {entry.chips.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
