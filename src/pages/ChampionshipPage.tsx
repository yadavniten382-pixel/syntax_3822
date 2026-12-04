import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Clock, Crown, Sparkles, Trophy } from 'lucide-react';
import { useCasino } from '../context/CasinoContext';
import { ASSETS } from '../data/seedData';
import { GameArtwork } from '../components/GameArtwork';
import { PlayerAvatar } from '../components/PlayerAvatar';

export const ChampionshipPage: React.FC = () => {
  const { adminConfig, leaderboardEntries } = useCasino();
  const [countdownText, setCountdownText] = useState('');

  useEffect(() => {
    const updateClock = () => {
      const target = new Date(adminConfig.championshipEndsAt).getTime();
      const diff = Math.max(0, target - Date.now());
      const hrs = Math.floor(diff / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diff % (1000 * 60)) / 1000);
      setCountdownText(
        `${String(hrs).padStart(2, '0')}h : ${String(mins).padStart(2, '0')}m : ${String(secs).padStart(2, '0')}s`
      );
    };

    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, [adminConfig.championshipEndsAt]);

  const qualified = leaderboardEntries.slice(0, 6);
  const champion = qualified[0];

  const triggerCelebration = () => {
    confetti({ particleCount: 95, spread: 75, origin: { y: 0.6 } });
  };

  return (
    <div className="space-y-6">
      {/* Status Banner if Demo Event Paused */}
      {!adminConfig.championshipActive && (
        <div className="rounded-xl bg-amber-500/15 border border-dotted border-amber-400/50 p-4 text-xs text-amber-200">
          Demo Championship Event is currently paused in the Admin Console. Showing latest qualified standings in preview mode.
        </div>
      )}

      {/* Hero Trophy & Countdown */}
      <div className="cv-card-gold rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-4 flex justify-center">
          <div className="w-56 h-56 rounded-2xl overflow-hidden border border-amber-400/50 shadow-[0_0_32px_rgba(245,158,11,0.25)]">
            <GameArtwork src={ASSETS.trophy3d} alt="CASINOVERSE 3D Championship Trophy" className="w-full h-full" />
          </div>
        </div>

        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="font-mono font-bold text-amber-300">
              TOURNAMENT STATUS: {adminConfig.championshipActive ? 'LIVE FINALS' : 'PAUSED (DEMO)'}
            </span>
            <span className="text-slate-400">·</span>
            <span className="text-cyan-300">Virtual Glory & Campus Trophy</span>
          </div>

          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white">
            CASINOVERSE Championship Arena
          </h2>

          <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
            The top virtual chip earners across all departments qualify for the final campus showcase. Earn chips through tables, Bounty Missions, and Comeback Puzzles to claim the crown.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <div className="rounded-xl bg-[#090e24] border border-amber-400/40 px-4 py-2.5 flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-amber-300" />
              <div>
                <p className="text-[11px] text-slate-400">Finals Countdown</p>
                <p className="font-mono font-bold text-base text-white tabular-nums">{countdownText}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={triggerCelebration}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-amber-400 text-[#050816] hover:bg-amber-300 transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span>Celebrate Top Contender</span>
            </button>
          </div>
        </div>
      </div>

      {/* Current Leader / Champion Announcement */}
      {champion && (
        <div className="cv-card-cyan rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-400/20 border border-amber-300/50 flex items-center justify-center text-amber-300">
              <Crown className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-cyan-300 font-semibold">
                {adminConfig.championshipActive ? 'Current Championship Leader' : 'Projected Arena Champion'}
              </p>
              <h3 className="font-display font-bold text-xl text-white">
                {champion.name} · {champion.department}
              </h3>
            </div>
          </div>
          <p className="font-mono text-2xl font-bold text-amber-300 tabular-nums">
            {champion.chips.toLocaleString()} Chips
          </p>
        </div>
      )}

      {/* Qualified Finalists Standings */}
      <div className="cv-card rounded-2xl p-5 space-y-4">
        <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-300" />
          <span>Qualified Players & Final Standings</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {qualified.map((q, idx) => (
            <div
              key={q.id}
              className={`flex items-center justify-between rounded-xl p-3.5 border ${
                q.isCurrentUser ? 'bg-cyan-500/10 border-cyan-400/50' : 'bg-[#090e24] border-violet-500/25'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono font-bold text-sm text-amber-300 w-6">#{idx + 1}</span>
                <PlayerAvatar avatarId={q.avatarId} name={q.name} size="sm" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white truncate">
                    {q.name} {q.isCurrentUser ? '(You)' : ''}
                  </p>
                  <p className="text-xs text-slate-400 truncate">
                    {q.casinoId} · {q.department} {q.isDemo ? '· Demo' : ''}
                  </p>
                </div>
              </div>
              <span className="font-mono text-sm font-bold text-amber-300 tabular-nums shrink-0">
                {q.chips.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
