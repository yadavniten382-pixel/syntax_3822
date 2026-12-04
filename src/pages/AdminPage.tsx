import React, { useState } from 'react';
import { Info, Plus, Shield, Users } from 'lucide-react';
import { useCasino } from '../context/CasinoContext';
import { TableStatus } from '../types/casino';

export const AdminPage: React.FC = () => {
  const {
    players,
    tables,
    allTransactions,
    missions,
    adminConfig,
    leaderboardEntries,
    updateAdminConfig,
    updateTableStatus,
    addCustomMission,
    adminAdjustPlayerChips,
  } = useCasino();

  const [adminUnlocked, setAdminUnlocked] = useState(true);
  const [passcodeInput, setPasscodeInput] = useState('FEST2026');
  const [newMissionTitle, setNewMissionTitle] = useState('');
  const [newMissionDesc, setNewMissionDesc] = useState('');
  const [newMissionReward, setNewMissionReward] = useState(300);

  if (!adminUnlocked) {
    return (
      <div className="cv-card rounded-2xl p-8 max-w-md mx-auto space-y-4">
        <h2 className="font-display font-bold text-xl text-white flex items-center gap-2">
          <Shield className="w-5 h-5 text-cyan-300" />
          <span>Organizer Demo Admin Login</span>
        </h2>
        <p className="text-xs text-slate-300">
          Demo Passcode: <code className="text-cyan-300">FEST2026</code> (Local hackathon demo control only, not production security).
        </p>
        <input
          type="text"
          value={passcodeInput}
          onChange={(e) => setPasscodeInput(e.target.value)}
          className="w-full rounded-lg bg-[#080d22] border border-violet-500/35 px-3 py-2 text-sm font-mono text-white"
        />
        <button
          type="button"
          onClick={() => {
            if (passcodeInput.trim().toUpperCase() === 'FEST2026') setAdminUnlocked(true);
          }}
          className="w-full py-2.5 rounded-xl text-sm font-semibold bg-cyan-400 text-[#050816]"
        >
          Open Organizer Console
        </button>
      </div>
    );
  }

  const handleAddMission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMissionTitle.trim()) return;
    addCustomMission({
      title: newMissionTitle.trim(),
      description: newMissionDesc.trim() || 'Custom organizer fest bounty objective.',
      difficulty: 'Tactical',
      reward: newMissionReward,
      target: 1,
      type: 'logic_challenge',
    });
    setNewMissionTitle('');
    setNewMissionDesc('');
  };

  return (
    <div className="space-y-6">
      <div className="cv-card-cyan rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 text-xs text-slate-200">
          <Info className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
          <span>
            Local Demo Organizer Console: Controls apply immediately to localStorage state. Not intended as production-secure authentication.
          </span>
        </div>
        <button
          type="button"
          onClick={() => setAdminUnlocked(false)}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-violet-400/40 text-slate-200 hover:bg-white/5 shrink-0"
        >
          Lock View
        </button>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="cv-card rounded-xl p-4">
          <p className="text-xs text-slate-400">Local Registrations</p>
          <p className="font-mono text-2xl font-bold text-white mt-1 tabular-nums">{players.length}</p>
        </div>
        <div className="cv-card rounded-xl p-4">
          <p className="text-xs text-slate-400">Starting Chip Config</p>
          <p className="font-mono text-2xl font-bold text-amber-300 mt-1 tabular-nums">
            {adminConfig.startingChips.toLocaleString()}
          </p>
        </div>
        <div className="cv-card rounded-xl p-4">
          <p className="text-xs text-slate-400">Total Transactions</p>
          <p className="font-mono text-2xl font-bold text-cyan-300 mt-1 tabular-nums">
            {allTransactions.length}
          </p>
        </div>
        <div className="cv-card rounded-xl p-4">
          <p className="text-xs text-slate-400">Active Missions</p>
          <p className="font-mono text-2xl font-bold text-emerald-300 mt-1 tabular-nums">{missions.length}</p>
        </div>
      </div>

      {/* Event & Starting Chip Controls + Table Occupancy */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 cv-card rounded-2xl p-5 space-y-4">
          <h3 className="font-display font-bold text-lg text-white">Event & Economy Controls</h3>

          <div>
            <label className="block text-xs text-slate-300 mb-1">Starting Virtual Chips (New Accounts)</label>
            <input
              type="number"
              min={100}
              step={100}
              value={adminConfig.startingChips}
              onChange={(e) => updateAdminConfig({ startingChips: Math.max(100, Number(e.target.value)) })}
              className="w-full rounded-lg bg-[#080d22] border border-violet-500/35 px-3 py-2 text-sm font-mono text-white"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1">Event Headline</label>
            <input
              type="text"
              value={adminConfig.eventHeadline}
              onChange={(e) => updateAdminConfig({ eventHeadline: e.target.value })}
              className="w-full rounded-lg bg-[#080d22] border border-violet-500/35 px-3 py-2 text-xs text-white"
            />
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => updateAdminConfig({ eventActive: !adminConfig.eventActive })}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border ${
                adminConfig.eventActive
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                  : 'bg-slate-800 border-slate-600 text-slate-300'
              }`}
            >
              Event: {adminConfig.eventActive ? 'ACTIVE' : 'PAUSED'}
            </button>

            <button
              type="button"
              onClick={() => updateAdminConfig({ championshipActive: !adminConfig.championshipActive })}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border ${
                adminConfig.championshipActive
                  ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                  : 'bg-slate-800 border-slate-600 text-slate-300'
              }`}
            >
              Championship: {adminConfig.championshipActive ? 'LIVE' : 'PAUSED'}
            </button>
          </div>
        </div>

        {/* Table Occupancy Controls */}
        <div className="lg:col-span-7 cv-card rounded-2xl p-5 space-y-4">
          <h3 className="font-display font-bold text-lg text-white">Table Occupancy Controls (Demo)</h3>
          <div className="space-y-2.5">
            {tables.map((t) => (
              <div
                key={t.id}
                className="rounded-xl bg-[#090e24] border border-violet-500/25 p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-white">{t.name}</p>
                  <p className="text-slate-400 font-mono">
                    {t.currentPlayers}/{t.maxPlayers} seats · {t.status}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  {(['AVAILABLE', 'IN PROGRESS', 'FULL'] as TableStatus[]).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => updateTableStatus(t.id, status)}
                      className={`px-2.5 py-1.5 rounded-lg font-mono text-[11px] border ${
                        t.status === status
                          ? 'bg-cyan-400 text-[#050816] border-cyan-300 font-bold'
                          : 'bg-[#0c1330] text-slate-300 border-violet-500/30'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Player Overview & Mission Creator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 cv-card rounded-2xl p-5 space-y-3">
          <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-cyan-300" />
            <span>Registered Players & Leaderboard Overview</span>
          </h3>
          {players.length === 0 ? (
            <p className="text-xs text-slate-400">
              No local player profiles registered yet. Register or click Demo Quick Play to inspect live balances.
            </p>
          ) : (
            <div className="space-y-2">
              {players.map((p) => {
                const entry = leaderboardEntries.find((e) => e.id === p.id);
                return (
                  <div
                    key={p.id}
                    className="rounded-xl bg-[#090e24] border border-violet-500/25 p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-white">
                        {p.fullName} ({p.casinoId})
                      </p>
                      <p className="text-slate-400">
                        {p.department} · {entry?.chips.toLocaleString() ?? 0} chips
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => adminAdjustPlayerChips(p.id, 250, 'Organizer Demo Bonus')}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 font-mono"
                      >
                        +250
                      </button>
                      <button
                        type="button"
                        onClick={() => adminAdjustPlayerChips(p.id, -100, 'Organizer Demo Adjustment')}
                        className="px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-400/50 text-rose-200 font-mono"
                      >
                        -100
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 cv-card rounded-2xl p-5 space-y-3">
          <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
            <Plus className="w-5 h-5 text-amber-300" />
            <span>Add Custom Bounty Mission</span>
          </h3>
          <form onSubmit={handleAddMission} className="space-y-3">
            <input
              type="text"
              required
              value={newMissionTitle}
              onChange={(e) => setNewMissionTitle(e.target.value)}
              placeholder="Mission title (e.g. Midnight Dice Sprint)"
              className="w-full rounded-lg bg-[#080d22] border border-violet-500/35 px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              value={newMissionDesc}
              onChange={(e) => setNewMissionDesc(e.target.value)}
              placeholder="Description..."
              className="w-full rounded-lg bg-[#080d22] border border-violet-500/35 px-3 py-2 text-xs text-white"
            />
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={50}
                step={50}
                value={newMissionReward}
                onChange={(e) => setNewMissionReward(Number(e.target.value))}
                className="w-28 rounded-lg bg-[#080d22] border border-violet-500/35 px-3 py-2 text-xs font-mono text-white"
              />
              <button
                type="submit"
                className="flex-1 py-2 px-4 rounded-lg text-xs font-semibold bg-amber-400 text-[#050816]"
              >
                Create Mission
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Global Transaction Log */}
      <div className="cv-card rounded-2xl p-5 space-y-3">
        <h3 className="font-display font-bold text-base text-white">Recent Platform Transactions</h3>
        {allTransactions.length === 0 ? (
          <p className="text-xs text-slate-400">No wallet transactions recorded yet.</p>
        ) : (
          <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
            {allTransactions.slice(0, 15).map((tx) => (
              <div key={tx.id} className="flex items-center justify-between text-xs py-1.5 border-b border-white/5 last:border-0">
                <span className="text-slate-300 truncate pr-3">
                  <span className="font-mono text-slate-500 mr-2">{tx.id}</span>
                  {tx.reason}
                </span>
                <span className={`font-mono font-bold shrink-0 ${tx.amount >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                  {tx.amount >= 0 ? `+${tx.amount}` : tx.amount}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
