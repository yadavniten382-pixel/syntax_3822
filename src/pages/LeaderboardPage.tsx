import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Medal, Search, Trophy } from 'lucide-react';
import { useCasino } from '../context/CasinoContext';
import { PlayerAvatar } from '../components/PlayerAvatar';

export const LeaderboardPage: React.FC = () => {
  const { leaderboardEntries, currentPlayer, currentPlayerRank } = useCasino();
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');

  const departments = useMemo(() => {
    const set = new Set(leaderboardEntries.map((e) => e.department));
    return ['ALL', ...Array.from(set)];
  }, [leaderboardEntries]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leaderboardEntries
      .map((entry, idx) => ({ ...entry, rank: idx + 1 }))
      .filter((entry) => {
        const matchesDept = deptFilter === 'ALL' || entry.department === deptFilter;
        const matchesQuery =
          !q ||
          entry.name.toLowerCase().includes(q) ||
          entry.username.toLowerCase().includes(q) ||
          entry.casinoId.toLowerCase().includes(q);
        return matchesDept && matchesQuery;
      });
  }, [leaderboardEntries, search, deptFilter]);

  const topThree = leaderboardEntries.slice(0, 3);
  // Visual 3D Podium order: 2nd (left), 1st (center tall), 3rd (right)
  const podiumOrder = [
    topThree[1] ? { entry: topThree[1], rank: 2, height: 'h-32 sm:h-36', accent: 'border-slate-300/60 bg-slate-400/10', medalColor: 'text-slate-200' } : null,
    topThree[0] ? { entry: topThree[0], rank: 1, height: 'h-40 sm:h-48', accent: 'border-amber-400/70 bg-amber-500/15', medalColor: 'text-amber-300' } : null,
    topThree[2] ? { entry: topThree[2], rank: 3, height: 'h-24 sm:h-28', accent: 'border-orange-400/60 bg-orange-500/10', medalColor: 'text-orange-300' } : null,
  ].filter(Boolean);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-2xl text-white flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-300" />
            <span>3D Live Leaderboard</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Ranked live by virtual chip balance. Seeded competitors are labeled as Demo players.
          </p>
        </div>
        {currentPlayer && (
          <div className="rounded-xl bg-[#0b122b] border border-dotted border-cyan-400/50 px-4 py-2 text-xs">
            <span className="text-slate-400">Your Position: </span>
            <strong className="font-mono text-cyan-300 text-sm">#{currentPlayerRank}</strong>
          </div>
        )}
      </div>

      {/* 3D WINNER PODIUM */}
      <div className="cv-card rounded-2xl p-6 sm:p-8 perspective-900">
        <div className="grid grid-cols-3 items-end gap-3 sm:gap-6 max-w-3xl mx-auto pt-4">
          {podiumOrder.map((slot) => {
            if (!slot) return null;
            const { entry, rank, height, accent, medalColor } = slot;
            return (
              <div key={entry.id} className="flex flex-col items-center text-center group">
                <div className="mb-3 flex flex-col items-center gap-1.5 transition-transform duration-300 group-hover:-translate-y-1.5">
                  {rank === 1 ? (
                    <Trophy className="w-7 h-7 text-amber-300 drop-shadow-[0_0_10px_rgba(251,191,36,0.6)]" />
                  ) : (
                    <Medal className={`w-6 h-6 ${medalColor}`} />
                  )}
                  <PlayerAvatar avatarId={entry.avatarId} name={entry.name} size="md" />
                  <p className="text-xs sm:text-sm font-bold text-white truncate max-w-[110px] sm:max-w-[160px]">
                    {entry.name}
                  </p>
                  <p className="font-mono text-xs font-bold text-amber-300 tabular-nums">
                    {entry.chips.toLocaleString()}
                  </p>
                </div>

                <div
                  className={`w-full ${height} rounded-t-2xl border-t-2 border-x ${accent} flex flex-col items-center justify-center shadow-inner`}
                  style={{ transform: 'rotateX(6deg)' }}
                >
                  <span className={`font-display font-extrabold text-2xl sm:text-3xl ${medalColor}`}>
                    #{rank}
                  </span>
                  <span className="text-[11px] text-slate-400 mt-1 truncate max-w-[90%]">
                    {entry.department}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SEARCH & FILTER BAR */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by player name, username, or Casino ID..."
            className="w-full rounded-xl bg-[#090e24] border border-violet-500/35 pl-9 pr-3 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
          />
        </div>
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="rounded-xl bg-[#090e24] border border-violet-500/35 px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
        >
          {departments.map((d) => (
            <option key={d} value={d}>
              {d === 'ALL' ? 'All Departments' : d}
            </option>
          ))}
        </select>
      </div>

      {/* RANKINGS TABLE */}
      <div className="cv-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#090e24] border-b border-violet-500/25 text-slate-400 text-xs">
              <tr>
                <th className="py-3 px-4">Rank</th>
                <th className="py-3 px-4">Player</th>
                <th className="py-3 px-4 hidden sm:table-cell">Department</th>
                <th className="py-3 px-4 hidden md:table-cell text-right">Wins / Games</th>
                <th className="py-3 px-4 text-right">Virtual Chips</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((entry) => (
                <tr
                  key={entry.id}
                  className={entry.isCurrentUser ? 'bg-cyan-500/10' : 'hover:bg-white/[0.02]'}
                >
                  <td className="py-3 px-4 font-mono font-bold text-white whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <span>#{entry.rank}</span>
                      {entry.rankChange > 0 && <ArrowUp className="w-3 h-3 text-emerald-400" />}
                      {entry.rankChange < 0 && <ArrowDown className="w-3 h-3 text-rose-400" />}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <PlayerAvatar avatarId={entry.avatarId} name={entry.name} size="sm" />
                      <div>
                        <p className="font-semibold text-white">
                          {entry.name} {entry.isCurrentUser ? '(You)' : ''}
                        </p>
                        <p className="text-[11px] text-slate-400 font-mono">
                          {entry.casinoId} {entry.isDemo ? '· Demo Competitor' : ''}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-300 hidden sm:table-cell">{entry.department}</td>
                  <td className="py-3 px-4 text-right font-mono text-slate-300 hidden md:table-cell tabular-nums">
                    {entry.wins}/{entry.gamesPlayed}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-amber-300 tabular-nums">
                    {entry.chips.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
