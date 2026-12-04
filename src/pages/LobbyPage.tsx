import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Info, LogOut, Play, Users, X } from 'lucide-react';
import { useCasino } from '../context/CasinoContext';
import { GameArtwork } from '../components/GameArtwork';
import { TableInfo } from '../types/casino';

export const LobbyPage: React.FC = () => {
  const { tables, joinedTableId, joinTable, leaveTable } = useCasino();
  const navigate = useNavigate();
  const [rulesTable, setRulesTable] = useState<TableInfo | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleJoinAndOpen = (table: TableInfo) => {
    setFeedback(null);
    if (table.status === 'FULL') {
      setFeedback({
        type: 'err',
        text: `${table.name} is currently FULL (${table.currentPlayers}/${table.maxPlayers}). Choose an Available table or free seats in the Admin Console.`,
      });
      return;
    }
    const res = joinTable(table.id);
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Cannot join table.' });
      return;
    }
    navigate(`/games/${table.gameId}`);
  };

  return (
    <div className="space-y-6">
      <div className="cv-card-cyan rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200">
          <Info className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
          <span>
            Table occupancy and seat counts are locally simulated for hackathon demo testing. Full tables prevent joining until seats open.
          </span>
        </div>
        {joinedTableId && (
          <button
            type="button"
            onClick={() => leaveTable(joinedTableId)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-rose-400/50 text-rose-200 hover:bg-rose-500/15 shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Leave Current Seat</span>
          </button>
        )}
      </div>

      {feedback && (
        <div
          className={`rounded-xl p-3.5 text-xs border ${
            feedback.type === 'err'
              ? 'bg-rose-500/15 border-rose-400/50 text-rose-200'
              : 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {tables.map((table) => {
          const isJoined = joinedTableId === table.id;
          const isFull = table.status === 'FULL' || table.currentPlayers >= table.maxPlayers;

          return (
            <div key={table.id} className="cv-card rounded-2xl overflow-hidden flex flex-col">
              <div className="aspect-[16/9] relative bg-[#090e24] overflow-hidden">
                <GameArtwork src={table.imagePath} alt={table.name} className="w-full h-full" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050816]/90 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                  <div>
                    <h2 className="font-display font-bold text-2xl text-white">{table.name}</h2>
                    <p className="text-xs text-slate-300">
                      Entry Fee: <span className="font-mono text-amber-300">{table.entryFee} chips</span>
                    </p>
                  </div>
                  <span
                    className={`text-xs font-mono font-semibold px-2.5 py-1 rounded-md border ${
                      table.status === 'FULL'
                        ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                        : table.status === 'IN PROGRESS'
                        ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                        : 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                    }`}
                  >
                    {table.status}
                  </span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <p className="text-sm text-slate-300 leading-relaxed">{table.description}</p>
                  <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-cyan-300" />
                      <span>
                        Occupancy (Demo):{' '}
                        <strong className="font-mono text-white">
                          {table.currentPlayers}/{table.maxPlayers}
                        </strong>
                      </span>
                    </span>
                    {isJoined && <span className="text-cyan-300 font-semibold">You are seated</span>}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {isJoined ? (
                    <>
                      <button
                        type="button"
                        onClick={() => navigate(`/games/${table.gameId}`)}
                        className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold bg-cyan-400 text-[#050816] hover:bg-cyan-300 transition-colors"
                      >
                        <Play className="w-4 h-4" />
                        <span>Resume Table</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => leaveTable(table.id)}
                        className="py-2.5 px-4 rounded-xl text-sm font-semibold border border-rose-400/50 text-rose-200 hover:bg-rose-500/15 transition-colors"
                      >
                        Leave Table
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={isFull}
                      onClick={() => handleJoinAndOpen(table)}
                      className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold transition-colors ${
                        isFull
                          ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                          : 'bg-cyan-400 text-[#050816] hover:bg-cyan-300'
                      }`}
                    >
                      <Play className="w-4 h-4" />
                      <span>{isFull ? 'Table Full' : 'Join Table'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setRulesTable(table)}
                    className="inline-flex items-center gap-1.5 py-2.5 px-4 rounded-xl text-sm font-medium border border-violet-400/45 text-slate-200 hover:bg-white/5 transition-colors"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Rules</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Rules Modal */}
      {rulesTable && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="cv-card rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-xl text-white">{rulesTable.name} Rules</h3>
              <button
                type="button"
                onClick={() => setRulesTable(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ul className="space-y-2.5 text-sm text-slate-300 list-disc pl-5">
              {rulesTable.rules.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRulesTable(null)}
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-cyan-400 text-[#050816]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
