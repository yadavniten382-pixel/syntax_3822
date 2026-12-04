import React, { useMemo, useState } from 'react';
import { Check, Info, Search, Swords, X } from 'lucide-react';
import { useCasino } from '../context/CasinoContext';
import { DEMO_COMPETITORS } from '../data/seedData';
import { GameId } from '../types/casino';
import { PlayerAvatar } from '../components/PlayerAvatar';

export const DuelsPage: React.FC = () => {
  const {
    currentPlayer,
    balance,
    duels,
    createDuel,
    respondToDuel,
    resolveDuelMatch,
    loginDemoPlayer,
  } = useCasino();

  const [searchQuery, setSearchQuery] = useState('');
  const [casinoIdInput, setCasinoIdInput] = useState('CV-8841');
  const [selectedOpponentName, setSelectedOpponentName] = useState('Aarav Mehta');
  const [selectedGame, setSelectedGame] = useState<GameId>('cyber-dice');
  const [wager, setWager] = useState(100);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [activeVsDuelId, setActiveVsDuelId] = useState<string | null>(null);

  const filteredOpponents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return DEMO_COMPETITORS;
    return DEMO_COMPETITORS.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.casinoId.toLowerCase().includes(q) ||
        d.department.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const activeVsDuel = duels.find((d) => d.id === activeVsDuelId);

  const handleSendChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = createDuel(
      selectedOpponentName || `Challenger ${casinoIdInput}`,
      casinoIdInput.trim().toUpperCase(),
      selectedGame,
      wager
    );
    if (!res.ok) {
      setFeedback({ ok: false, text: res.error || 'Could not send challenge.' });
      return;
    }
    setFeedback({
      ok: true,
      text: `Challenge sent to ${selectedOpponentName} (${casinoIdInput}) for ${wager} virtual chips!`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="cv-card-cyan rounded-2xl p-4 sm:p-5 flex items-start gap-2.5 text-xs sm:text-sm text-slate-200">
        <Info className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
        <span>
          Friend Duels run in local demo mode using simulated campus opponents when live peer multiplayer is unavailable.
        </span>
      </div>

      {!currentPlayer && (
        <div className="cv-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-300">Sign in or load Demo Challenger to send and play Friend Duels.</span>
          <button
            type="button"
            onClick={loginDemoPlayer}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-cyan-400 text-[#050816]"
          >
            Load Demo Account
          </button>
        </div>
      )}

      {/* VS SCREEN OVERLAY */}
      {activeVsDuel && (
        <div className="cv-card-gold rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-amber-300">1V1 DUEL ARENA · SIMULATED DEMO MATCH</span>
            <button
              type="button"
              onClick={() => setActiveVsDuelId(null)}
              className="text-xs text-slate-400 hover:text-white"
            >
              Close VS Screen
            </button>
          </div>
          <div className="grid grid-cols-3 items-center text-center gap-4 py-4">
            <div className="space-y-1">
              <p className="font-display font-bold text-lg text-white">{activeVsDuel.challengerName}</p>
              <p className="font-mono text-xs text-cyan-300">{activeVsDuel.challengerCasinoId}</p>
            </div>
            <div>
              <p className="font-display font-extrabold text-3xl text-amber-300">VS</p>
              <p className="text-xs text-slate-300 mt-1">
                {activeVsDuel.gameId} · {activeVsDuel.wager} Chips
              </p>
            </div>
            <div className="space-y-1">
              <p className="font-display font-bold text-lg text-white">{activeVsDuel.opponentName}</p>
              <p className="font-mono text-xs text-violet-300">{activeVsDuel.opponentCasinoId}</p>
            </div>
          </div>

          <div className="flex justify-center">
            {activeVsDuel.status === 'COMPLETED' ? (
              <p className="text-sm font-semibold text-emerald-300">{activeVsDuel.summary}</p>
            ) : (
              <button
                type="button"
                onClick={() => resolveDuelMatch(activeVsDuel.id)}
                className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-amber-400 text-[#050816] hover:bg-amber-300"
              >
                Play & Resolve 1v1 Match
              </button>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Send Challenge & Search Demo Players */}
        <div className="lg:col-span-6 cv-card rounded-2xl p-5 space-y-5">
          <h2 className="font-display font-bold text-xl text-white flex items-center gap-2">
            <Swords className="w-5 h-5 text-cyan-300" />
            <span>Issue a Friend Duel</span>
          </h2>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search demo players by name, department, or Casino ID..."
              className="w-full rounded-lg bg-[#080d22] border border-violet-500/35 pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
            {filteredOpponents.map((opp) => (
              <button
                key={opp.id}
                type="button"
                onClick={() => {
                  setCasinoIdInput(opp.casinoId);
                  setSelectedOpponentName(opp.name);
                }}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition-colors ${
                  casinoIdInput === opp.casinoId
                    ? 'bg-cyan-400/15 border-cyan-400'
                    : 'bg-[#090e24] border-violet-500/25 hover:border-cyan-400/40'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <PlayerAvatar avatarId={opp.avatarId} name={opp.name} size="sm" />
                  <div>
                    <p className="text-xs font-semibold text-white">{opp.name} (Demo)</p>
                    <p className="text-[11px] text-slate-400">
                      {opp.casinoId} · {opp.department}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs text-amber-300">{opp.chips.toLocaleString()}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSendChallenge} className="space-y-3 pt-2 border-t border-violet-500/20">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Target Casino ID</label>
                <input
                  type="text"
                  required
                  value={casinoIdInput}
                  onChange={(e) => setCasinoIdInput(e.target.value)}
                  className="w-full rounded-lg bg-[#080d22] border border-violet-500/35 px-3 py-2 text-xs font-mono text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Supported Game</label>
                <select
                  value={selectedGame}
                  onChange={(e) => setSelectedGame(e.target.value as GameId)}
                  className="w-full rounded-lg bg-[#080d22] border border-violet-500/35 px-3 py-2 text-xs text-white"
                >
                  <option value="cyber-dice">Cyber Dice</option>
                  <option value="neon-blackjack">Neon Blackjack</option>
                  <option value="higher-lower">Higher or Lower</option>
                  <option value="quantum-roulette">Quantum Roulette</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">
                Virtual Wager (Your balance: {balance.toLocaleString()})
              </label>
              <input
                type="number"
                min={25}
                max={Math.max(25, balance)}
                step={25}
                value={wager}
                onChange={(e) => setWager(Number(e.target.value))}
                className="w-full rounded-lg bg-[#080d22] border border-violet-500/35 px-3 py-2 text-xs font-mono text-white"
              />
            </div>

            {feedback && (
              <p className={`text-xs ${feedback.ok ? 'text-emerald-300' : 'text-rose-300'}`}>{feedback.text}</p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-cyan-400 text-[#050816] hover:bg-cyan-300"
            >
              Send 1v1 Duel Challenge
            </button>
          </form>
        </div>

        {/* Active Challenges & Duel History */}
        <div className="lg:col-span-6 cv-card rounded-2xl p-5 space-y-4">
          <h2 className="font-display font-bold text-xl text-white">Active Challenges & Duel History</h2>
          <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
            {duels.map((d) => (
              <div key={d.id} className="rounded-xl bg-[#090e24] border border-violet-500/25 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-white">
                    {d.challengerName} vs {d.opponentName}
                  </span>
                  <span className="font-mono text-amber-300">{d.wager} Chips</span>
                </div>
                <p className="text-xs text-slate-400">
                  Game: <span className="text-cyan-300">{d.gameId}</span> · Status:{' '}
                  <span className="text-white font-medium">{d.status}</span> · Demo Simulated
                </p>

                {d.summary && <p className="text-xs text-emerald-300">{d.summary}</p>}

                <div className="flex flex-wrap gap-2 pt-1">
                  {d.status === 'PENDING' && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          respondToDuel(d.id, true);
                          setActiveVsDuelId(d.id);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/30"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Accept & Enter VS</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => respondToDuel(d.id, false)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-500/20 border border-rose-400/50 text-rose-200 hover:bg-rose-500/30"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Decline</span>
                      </button>
                    </>
                  )}
                  {d.status === 'ACCEPTED' && (
                    <button
                      type="button"
                      onClick={() => setActiveVsDuelId(d.id)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-400 text-[#050816]"
                    >
                      Open VS Arena
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
