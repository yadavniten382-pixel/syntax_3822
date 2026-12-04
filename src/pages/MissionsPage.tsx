import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Award, Brain, CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { useCasino } from '../context/CasinoContext';
import { ACHIEVEMENTS } from '../data/seedData';
import { COMEBACK_LOGIC_CHALLENGES, LogicChallenge } from '../services/gameEngines';
import { soundService } from '../services/soundService';

export const MissionsPage: React.FC = () => {
  const {
    currentPlayer,
    missions,
    missionProgressList,
    unlockedAchievements,
    completedLogicChallenges,
    claimMission,
    completeLogicChallenge,
    loginDemoPlayer,
  } = useCasino();

  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [puzzleFeedback, setPuzzleFeedback] = useState<Record<string, { ok: boolean; msg: string }>>({});
  const [bannerMsg, setBannerMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const handleClaim = (missionId: string) => {
    const res = claimMission(missionId);
    if (res.ok) {
      soundService.playWin();
      confetti({ particleCount: 55, spread: 50, origin: { y: 0.7 } });
      setBannerMsg({ ok: true, text: 'Mission reward credited to your virtual wallet!' });
    } else {
      setBannerMsg({ ok: false, text: res.error || 'Could not claim mission.' });
    }
  };

  const handleSolvePuzzle = (challenge: LogicChallenge) => {
    const chosen = selectedAnswers[challenge.id];
    if (chosen === undefined) {
      setPuzzleFeedback((prev) => ({
        ...prev,
        [challenge.id]: { ok: false, msg: 'Select an answer option first.' },
      }));
      return;
    }

    if (chosen !== challenge.correctIndex) {
      soundService.playLoss();
      setPuzzleFeedback((prev) => ({
        ...prev,
        [challenge.id]: { ok: false, msg: 'Incorrect solution. Review the odds and try again!' },
      }));
      return;
    }

    const res = completeLogicChallenge(challenge.id, challenge.reward, challenge.title);
    if (res.ok) {
      soundService.playWin();
      setPuzzleFeedback((prev) => ({
        ...prev,
        [challenge.id]: {
          ok: true,
          msg: `Correct! +${challenge.reward} virtual chips awarded. ${challenge.explanation}`,
        },
      }));
    } else {
      setPuzzleFeedback((prev) => ({
        ...prev,
        [challenge.id]: { ok: false, msg: res.error || 'Already solved.' },
      }));
    }
  };

  return (
    <div className="space-y-8">
      {!currentPlayer && (
        <div className="cv-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-300">Sign in or load Demo Challenger to track and claim mission rewards.</span>
          <button
            type="button"
            onClick={loginDemoPlayer}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-cyan-400 text-[#050816]"
          >
            Load Demo Account
          </button>
        </div>
      )}

      {bannerMsg && (
        <div
          className={`rounded-xl p-3.5 border text-xs font-medium ${
            bannerMsg.ok
              ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
              : 'bg-rose-500/15 border-rose-400/50 text-rose-200'
          }`}
        >
          {bannerMsg.text}
        </div>
      )}

      {/* BOUNTY MISSIONS */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-white flex items-center gap-2">
            <Award className="w-6 h-6 text-amber-300" />
            <span>Bounty Missions</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Progress updates automatically from your real local gameplay across CASINOVERSE tables.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {missions.map((m) => {
            const prog = missionProgressList.find((p) => p.missionId === m.id);
            const current = prog?.current ?? 0;
            const pct = Math.min(100, Math.round((current / m.target) * 100));
            const completed = Boolean(prog?.completed);
            const claimed = Boolean(prog?.claimed);

            return (
              <div key={m.id} className="cv-card rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-cyan-300 font-medium">{m.difficulty}</span>
                    <span className="font-mono font-bold text-amber-300">+{m.reward} Chips</span>
                  </div>
                  <h3 className="font-display font-bold text-lg text-white">{m.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{m.description}</p>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                      <span>Progress</span>
                      <span className="font-mono text-white">
                        {current}/{m.target}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          completed ? 'bg-emerald-400' : 'bg-cyan-400'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!completed || claimed}
                    onClick={() => handleClaim(m.id)}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold transition-colors ${
                      claimed
                        ? 'bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 cursor-default'
                        : completed
                        ? 'bg-amber-400 text-[#050816] hover:bg-amber-300'
                        : 'bg-slate-800 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {claimed ? 'Reward Claimed' : completed ? `Claim +${m.reward} Chips` : 'Complete Objective to Claim'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* COMEBACK LOGIC CHALLENGES */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-white flex items-center gap-2">
            <Brain className="w-6 h-6 text-cyan-300" />
            <span>Comeback Missions — Logic Challenges</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Short skill-based probability and sequence puzzles to earn virtual chip boosts.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {COMEBACK_LOGIC_CHALLENGES.map((ch) => {
            const solved = completedLogicChallenges.includes(ch.id);
            const fb = puzzleFeedback[ch.id];

            return (
              <div key={ch.id} className="cv-card-cyan rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-cyan-300">{ch.title}</span>
                    <span className="font-mono font-bold text-amber-300">+{ch.reward} Chips</span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">{ch.prompt}</p>

                  <div className="space-y-1.5">
                    {ch.options.map((opt, idx) => (
                      <button
                        key={opt}
                        type="button"
                        disabled={solved}
                        onClick={() => setSelectedAnswers((prev) => ({ ...prev, [ch.id]: idx }))}
                        className={`w-full text-left px-3 py-2 rounded-lg text-xs border transition-colors ${
                          selectedAnswers[ch.id] === idx
                            ? 'bg-cyan-400/20 border-cyan-400 text-white'
                            : 'bg-[#090e24] border-violet-500/30 text-slate-300 hover:border-cyan-400/50'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  {fb && (
                    <p className={`text-[11px] ${fb.ok ? 'text-emerald-300' : 'text-rose-300'}`}>{fb.msg}</p>
                  )}
                  <button
                    type="button"
                    disabled={solved}
                    onClick={() => handleSolvePuzzle(ch)}
                    className={`w-full py-2 px-4 rounded-xl text-xs font-semibold ${
                      solved
                        ? 'bg-emerald-500/15 border border-emerald-400/40 text-emerald-200'
                        : 'bg-cyan-400 text-[#050816] hover:bg-cyan-300'
                    }`}
                  >
                    {solved ? 'Challenge Solved' : 'Submit Answer'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ACHIEVEMENT BADGES */}
      <section className="space-y-4">
        <h2 className="font-display font-bold text-2xl text-white flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-violet-300" />
          <span>Achievement Badges</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = unlockedAchievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`rounded-2xl p-4 border flex items-start gap-3.5 ${
                  unlocked
                    ? 'cv-card-gold'
                    : 'bg-[#090e22]/70 border-slate-800 opacity-75'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    unlocked ? 'bg-amber-400/20 text-amber-300' : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  {unlocked ? <CheckCircle2 className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-bold text-sm text-white">{ach.title}</h3>
                    <span className="font-mono text-xs text-amber-300">+{ach.reward}</span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1">{ach.description}</p>
                  <p className="text-[11px] mt-1.5 font-medium text-cyan-300">
                    {unlocked ? 'Unlocked & Credited' : 'Locked'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
