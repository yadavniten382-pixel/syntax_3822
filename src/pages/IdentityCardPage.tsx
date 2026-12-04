import React, { useState } from 'react';
import { Award, Check, Copy, Crown, RotateCw } from 'lucide-react';
import { useCasino } from '../context/CasinoContext';
import { ACHIEVEMENTS } from '../data/seedData';
import { Chip3D } from '../components/Chip3D';
import { PlayerAvatar } from '../components/PlayerAvatar';

export const IdentityCardPage: React.FC = () => {
  const { currentPlayer, balance, currentPlayerRank, unlockedAchievements, gameRecords, loginDemoPlayer } =
    useCasino();
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [flipped, setFlipped] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!currentPlayer) {
    return (
      <div className="cv-card rounded-2xl p-8 text-center max-w-lg mx-auto space-y-4">
        <h2 className="font-display font-bold text-xl text-white">Generate Your Casino Identity Card</h2>
        <p className="text-xs text-slate-300">
          Sign in or load the Demo Challenger to inspect your shareable 3D Casino ID pass.
        </p>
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

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 20;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -16;
    setTilt({ x, y });
  };

  const handleCopyId = () => {
    navigator.clipboard?.writeText(currentPlayer.casinoId).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const unlockedList = ACHIEVEMENTS.filter((a) => unlockedAchievements.includes(a.id));

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-2xl text-white">Casino Identity Card</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Move your cursor over the card for 3D tilt or flip it to inspect unlocked badges.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyId}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-cyan-400/45 text-cyan-200 hover:bg-cyan-400/10"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'ID Copied' : `Copy ${currentPlayer.casinoId}`}</span>
          </button>
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-violet-600/30 border border-violet-400/50 text-white hover:bg-violet-600/45"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>{flipped ? 'Show Front' : 'Flip Card'}</span>
          </button>
        </div>
      </div>

      {/* 3D INTERACTIVE CARD */}
      <div
        className="perspective-1200"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      >
        <div
          className="relative w-full min-h-[300px] transition-transform duration-300 preserve-3d"
          style={{
            transform: `rotateY(${tilt.x + (flipped ? 180 : 0)}deg) rotateX(${tilt.y}deg)`,
          }}
        >
          {/* FRONT FACE */}
          <div className="backface-hidden cv-card-cyan rounded-3xl p-6 sm:p-8 flex flex-col justify-between min-h-[300px]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-display font-bold text-lg text-white">CASINOVERSE PASS</p>
                <p className="text-xs text-cyan-300">Official College Fest Arena Pass · Play Money Only</p>
              </div>
              <Chip3D size={42} label="ID" spinning />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-5 my-6">
              <PlayerAvatar
                avatarId={currentPlayer.avatarId}
                name={currentPlayer.fullName}
                size="lg"
                ceoCrown={currentPlayer.ceoOutfitUnlocked}
              />
              <div className="space-y-1">
                <h3 className="font-display font-extrabold text-2xl text-white">{currentPlayer.fullName}</h3>
                <p className="text-xs text-slate-300">
                  @{currentPlayer.username} · {currentPlayer.department}
                </p>
                {currentPlayer.employeeOfTheMonth && (
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 pt-1">
                    <Crown className="w-4 h-4" />
                    <span>Employee of the Month · CEO Outfit</span>
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-cyan-400/25">
              <div>
                <p className="text-[11px] text-slate-400">Casino ID</p>
                <p className="font-mono font-bold text-sm text-cyan-300">{currentPlayer.casinoId}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Arena Rank</p>
                <p className="font-mono font-bold text-sm text-white">#{currentPlayerRank}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Virtual Chips</p>
                <p className="font-mono font-bold text-sm text-amber-300 tabular-nums">
                  {balance.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* BACK FACE */}
          <div
            className="backface-hidden cv-card-gold rounded-3xl p-6 sm:p-8 absolute inset-0 flex flex-col justify-between"
            style={{ transform: 'rotateY(180deg)' }}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-300" />
                <span>Unlocked Achievements ({unlockedList.length}/{ACHIEVEMENTS.length})</span>
              </h3>
              <span className="font-mono text-xs text-amber-300">{gameRecords.length} Games Played</span>
            </div>

            {unlockedList.length === 0 ? (
              <p className="text-sm text-slate-300 my-auto text-center">
                Play games or defeat Mr. Ledger in Hire or Fire to stamp badges onto your pass.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 my-4">
                {unlockedList.map((a) => (
                  <div key={a.id} className="rounded-xl bg-[#090e24] border border-amber-400/35 p-3">
                    <p className="text-xs font-bold text-amber-300">{a.title}</p>
                    <p className="text-[11px] text-slate-300 mt-0.5">{a.description}</p>
                  </div>
                ))}
              </div>
            )}

            <p className="text-[11px] text-slate-400 text-center">
              Issued {new Date(currentPlayer.createdAt).toLocaleDateString()} · CASINOVERSE Virtual Arena
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
