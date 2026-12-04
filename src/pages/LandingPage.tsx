import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Briefcase,
  IdCard,
  ShieldCheck,
  Smile,
  Sparkles,
  Swords,
  Trophy,
} from 'lucide-react';
import { useCasino } from '../context/CasinoContext';
import { ASSETS } from '../data/seedData';
import { Chip3D } from '../components/Chip3D';
import { GameArtwork } from '../components/GameArtwork';
import { Mascot3D } from '../components/Mascot3D';
import { PlayerAvatar } from '../components/PlayerAvatar';

export const LandingPage: React.FC = () => {
  const {
    currentPlayer,
    tables,
    leaderboardEntries,
    adminConfig,
    mascotMood,
    loginDemoPlayer,
  } = useCasino();
  const navigate = useNavigate();
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [rulesModalOpen, setRulesModalOpen] = useState(false);

  const topThree = leaderboardEntries.slice(0, 3);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 18;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -14;
    setParallax({ x, y });
  };

  const handleEnterArena = () => {
    if (currentPlayer) {
      navigate('/dashboard');
    } else {
      navigate('/register');
    }
  };

  return (
    <div className="min-h-screen bg-[#050816] text-slate-100 flex flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#050816]/85 backdrop-blur-md border-b border-violet-500/20">
        <div className="max-w-[1280px] mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6">
          <Link to="/" className="font-display font-bold text-xl tracking-tight text-white whitespace-nowrap shrink-0">
            CASINOVERSE
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            <a href="#hero" className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0">
              Home
            </a>
            <a href="#games" className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0">
              Games
            </a>
            <a href="#features" className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0">
              Missions
            </a>
            <a href="#leaderboard" className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0">
              Leaderboard
            </a>
            <a href="#how-it-works" className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0">
              About
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {currentPlayer ? (
              <Link
                to="/dashboard"
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-cyan-400 text-[#050816] hover:bg-cyan-300 transition-colors whitespace-nowrap shrink-0"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3.5 py-2 rounded-lg text-sm font-medium text-slate-200 hover:text-white transition-colors whitespace-nowrap shrink-0"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-cyan-400 text-[#050816] hover:bg-cyan-300 transition-colors whitespace-nowrap shrink-0"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* HERO SECTION WITH 3D INTERACTIVE SCENE */}
      <section
        id="hero"
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={() => setParallax({ x: 0, y: 0 })}
        className="relative overflow-hidden border-b border-violet-500/20"
      >
        {/* Subtle atmospheric lighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/4 w-[520px] h-[520px] rounded-full bg-violet-700/20 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-1/6 w-[440px] h-[440px] rounded-full bg-cyan-500/15 blur-[110px]"
        />

        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-medium text-cyan-300 tracking-wide">
                College Fest Virtual Arena · Play Money Only · Zero Real-Money Risk
              </p>

              <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight text-white leading-[1.06] text-balance">
                ENTER THE CASINOVERSE.
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
                A futuristic virtual gaming arena where strategy, creativity and competition collide.
                Play interactive 3D tables, complete bounty missions, and challenge rivals in organizer showdowns.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={handleEnterArena}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-cyan-400 text-[#050816] hover:bg-cyan-300 transition-colors shadow-[0_8px_24px_rgba(34,211,238,0.28)] whitespace-nowrap"
                >
                  <span>Enter the Arena</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <Link
                  to="/lobby"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm border border-dotted border-violet-400/60 text-slate-100 hover:border-cyan-400/70 hover:bg-white/5 transition-colors whitespace-nowrap"
                >
                  Explore Games
                </Link>

                {!currentPlayer && (
                  <button
                    type="button"
                    onClick={() => {
                      loginDemoPlayer();
                      navigate('/dashboard');
                    }}
                    className="text-sm font-medium text-amber-300 hover:text-amber-200 underline underline-offset-4 whitespace-nowrap"
                  >
                    Instant Demo Sign-In
                  </button>
                )}
              </div>

              {/* Event Announcement Card */}
              <div className="cv-card-cyan rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-cyan-300">Event Announcement · College Fest 2026</p>
                  <p className="text-sm font-semibold text-white mt-0.5">{adminConfig.eventHeadline}</p>
                </div>
                <Link
                  to="/championship"
                  className="text-xs font-semibold text-amber-300 hover:text-amber-200 whitespace-nowrap shrink-0"
                >
                  View Championship →
                </Link>
              </div>
            </div>

            {/* Right 3D Interactive Hero Scene */}
            <div className="lg:col-span-6 perspective-1200">
              <div
                className="relative rounded-2xl overflow-hidden cv-card p-3 transition-transform duration-200 preserve-3d"
                style={{
                  transform: `rotateY(${parallax.x * 0.65}deg) rotateX(${parallax.y * 0.65}deg)`,
                }}
              >
                <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-[#090e23]">
                  <GameArtwork
                    src={ASSETS.heroArena}
                    alt="CASINOVERSE 3D Virtual Casino Arena"
                    className="w-full h-full"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050816]/85 via-[#050816]/20 to-transparent" />

                  {/* Rotating 3D Casino Chip */}
                  <div
                    className="absolute top-4 left-4 flex items-center gap-3 bg-[#080d22]/85 backdrop-blur-md border border-dotted border-amber-400/50 rounded-xl px-3 py-2"
                    style={{ transform: `translateZ(30px) translate(${parallax.x * -0.5}px, ${parallax.y * -0.5}px)` }}
                  >
                    <Chip3D size={38} label="1K" spinning />
                    <div className="leading-tight">
                      <p className="text-xs font-semibold text-amber-300">1,000 Starting Chips</p>
                      <p className="text-[11px] text-slate-300">Virtual play money</p>
                    </div>
                  </div>

                  {/* Floating 3D Playing Cards & Rotating Dice */}
                  <div
                    className="hidden sm:flex absolute top-4 right-4 items-center gap-2.5"
                    style={{ transform: `translateZ(40px) translate(${parallax.x * 0.7}px, ${parallax.y * 0.7}px)` }}
                  >
                    <div className="w-11 h-14 rounded-lg bg-[#0d1430]/95 border border-cyan-400/60 shadow-lg flex flex-col items-center justify-center -rotate-6 animate-float-slow">
                      <span className="text-xs font-bold text-cyan-300">A</span>
                      <span className="text-sm text-cyan-300">♠</span>
                    </div>
                    <div className="w-11 h-14 rounded-lg bg-[#160f2e]/95 border border-amber-400/60 shadow-lg flex flex-col items-center justify-center rotate-6 animate-float-slow">
                      <span className="text-xs font-bold text-amber-300">K</span>
                      <span className="text-sm text-amber-300">♦</span>
                    </div>
                    <div className="w-11 h-11 rounded-lg bg-[#0f1738]/95 border border-violet-400/60 shadow-lg flex items-center justify-center animate-spin-chip">
                      <span className="font-mono font-bold text-sm text-violet-200">7</span>
                    </div>
                  </div>

                  {/* Mascot Chipper inside Hero Scene */}
                  <div
                    className="absolute bottom-3 right-3 flex items-end gap-2 bg-[#070b1e]/85 backdrop-blur-md border border-dotted border-cyan-400/45 rounded-2xl px-3 py-2"
                    style={{ transform: `translateZ(35px)` }}
                  >
                    <Mascot3D mood={mascotMood} size="sm" interactiveTilt={false} />
                    <div className="pr-1">
                      <p className="text-xs font-semibold text-white">Meet Chipper</p>
                      <p className="text-[11px] text-cyan-300">Arena Host & Mascot</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Event Statistics Row */}
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="cv-card rounded-xl p-4">
              <p className="text-xs text-slate-400">Playable Tables</p>
              <p className="font-mono text-2xl font-bold text-white mt-1 tabular-nums">4 Arenas</p>
            </div>
            <div className="cv-card rounded-xl p-4">
              <p className="text-xs text-slate-400">Welcome Allocation</p>
              <p className="font-mono text-2xl font-bold text-amber-300 mt-1 tabular-nums">
                {adminConfig.startingChips.toLocaleString()} Chips
              </p>
            </div>
            <div className="cv-card rounded-xl p-4">
              <p className="text-xs text-slate-400">Surprise Challenges</p>
              <p className="font-mono text-2xl font-bold text-cyan-300 mt-1 tabular-nums">2 Modes</p>
            </div>
            <div className="cv-card rounded-xl p-4">
              <p className="text-xs text-slate-400">Real-Money Risk</p>
              <p className="font-mono text-2xl font-bold text-emerald-300 mt-1 tabular-nums">0.00 INR</p>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED GAMES */}
      <section id="games" className="max-w-[1280px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">Featured Casino Tables</h2>
            <p className="text-sm text-slate-300 mt-1">
              Four distinct virtual play-money games powered by dedicated calculation engines.
            </p>
          </div>
          <Link to="/lobby" className="text-sm font-semibold text-cyan-300 hover:text-cyan-200 whitespace-nowrap">
            Open Full Lobby →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {tables.map((table) => (
            <div key={table.id} className="cv-card rounded-2xl overflow-hidden flex flex-col">
              <div className="aspect-[4/3] relative overflow-hidden bg-[#0a0f24]">
                <GameArtwork src={table.imagePath} alt={table.name} className="w-full h-full hover:scale-105 transition-transform duration-300" />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-1">
                    <span>Entry: {table.entryFee} chips</span>
                    <span className={table.status === 'FULL' ? 'text-rose-300' : 'text-cyan-300'}>
                      {table.status}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-lg text-white">{table.name}</h3>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{table.description}</p>
                </div>
                <Link
                  to={`/games/${table.gameId}`}
                  className="w-full text-center py-2 px-4 rounded-lg text-xs font-semibold bg-violet-600/25 border border-violet-400/40 text-white hover:bg-violet-600/40 transition-colors"
                >
                  Launch {table.name}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* HOW THE ARENA WORKS */}
      <section id="how-it-works" className="border-y border-violet-500/20 bg-[#080d20]/60">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-white mb-8">How the Arena Works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { step: '01.', title: 'Verify your Casino ID', desc: 'Register in seconds to receive a unique Campus Casino ID and 1,000 virtual chips.' },
              { step: '02.', title: 'Enter a game', desc: 'Join available tables across Dice, Blackjack, Higher or Lower, or Quantum Roulette.' },
              { step: '03.', title: 'Earn virtual chips', desc: 'Win rounds and collect payouts into your centralized, tamper-safe virtual wallet.' },
              { step: '04.', title: 'Complete challenges', desc: 'Clear Bounty Missions, Comeback Logic Puzzles, and Hire or Fire showdowns.' },
              { step: '05.', title: 'Compete for championship', desc: 'Climb the live 3D podium and qualify for the College Fest Championship Trophy.' },
            ].map((item) => (
              <div key={item.step} className="cv-card rounded-xl p-5">
                <p className="font-mono text-sm font-bold text-cyan-300">{item.step}</p>
                <h3 className="font-display font-semibold text-base text-white mt-2">{item.title}</h3>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED SECTIONS & SURPRISE CHALLENGES */}
      <section id="features" className="max-w-[1280px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-14">
        <div className="mb-8">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
            Arena Modes & Organizer Challenges
          </h2>
          <p className="text-sm text-slate-300 mt-1">
            Beyond the tables: interactive missions, 1v1 campus duels, and live surprise challenges.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <Link to="/missions" className="cv-card rounded-2xl p-5 hover:border-cyan-400/60 transition-colors">
            <Award className="w-6 h-6 text-amber-300 mb-3" />
            <h3 className="font-display font-bold text-lg text-white">Bounty Missions & Comeback Puzzles</h3>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              Track real game variety, win streaks, and solve Comeback Logic Challenges for bonus chips.
            </p>
          </Link>

          <Link to="/duels" className="cv-card rounded-2xl p-5 hover:border-cyan-400/60 transition-colors">
            <Swords className="w-6 h-6 text-cyan-300 mb-3" />
            <h3 className="font-display font-bold text-lg text-white">Friend Duels</h3>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              Look up peers by Casino ID, issue a virtual chip challenge, and face off in a VS arena.
            </p>
          </Link>

          <Link to="/identity-card" className="cv-card rounded-2xl p-5 hover:border-cyan-400/60 transition-colors">
            <IdCard className="w-6 h-6 text-violet-300 mb-3" />
            <h3 className="font-display font-bold text-lg text-white">Casino Identity Card</h3>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              Inspect your 3D-tilting campus pass featuring rank, achievements, and Employee of the Month seal.
            </p>
          </Link>

          <Link to="/hire-or-fire" className="cv-card-gold rounded-2xl p-5 hover:border-amber-300 transition-colors">
            <Briefcase className="w-6 h-6 text-amber-300 mb-3" />
            <h3 className="font-display font-bold text-lg text-white">Hire or Fire — Interview Showdown</h3>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              Outwit rival VaultX interviewer Mr. Ledger with witty answers, combos, and Counter-Questions to unlock CEO Outfit.
            </p>
          </Link>

          <Link to="/mood-swings" className="cv-card-cyan rounded-2xl p-5 hover:border-cyan-300 transition-colors">
            <Smile className="w-6 h-6 text-cyan-300 mb-3" />
            <h3 className="font-display font-bold text-lg text-white">Mood Swings — 3D Mascot Edition</h3>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              Experience Chipper’s four reactive 3D moods: Happy, Bored (15s idle), Missed You (tab return), and Annoyed.
            </p>
          </Link>

          <Link to="/admin" className="cv-card rounded-2xl p-5 hover:border-violet-400/70 transition-colors">
            <Sparkles className="w-6 h-6 text-violet-300 mb-3" />
            <h3 className="font-display font-bold text-lg text-white">Organizer Admin Console</h3>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              Manage local demo table occupancy, starting chip allocations, custom missions, and championship status.
            </p>
          </Link>
        </div>
      </section>

      {/* ARENA TOP CONTENDERS */}
      <section id="leaderboard" className="max-w-[1280px] mx-auto w-full px-4 sm:px-6 lg:px-8 pb-16">
        <div className="cv-card rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display font-bold text-2xl text-white flex items-center gap-2.5">
                <Trophy className="w-6 h-6 text-amber-300" />
                <span>Arena Top Contenders</span>
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Includes seeded demo campus competitors alongside your live local profile balance.
              </p>
            </div>
            <Link to="/leaderboard" className="text-sm font-semibold text-cyan-300 hover:text-cyan-200 whitespace-nowrap">
              View Full 3D Podium →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {topThree.map((entry, idx) => (
              <div
                key={entry.id}
                className={`rounded-xl p-4 border ${
                  idx === 0
                    ? 'bg-amber-500/10 border-amber-400/45'
                    : idx === 1
                    ? 'bg-slate-400/10 border-slate-300/35'
                    : 'bg-orange-700/10 border-orange-400/35'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <PlayerAvatar avatarId={entry.avatarId} name={entry.name} size="md" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white truncate">
                        #{idx + 1} · {entry.name}
                      </p>
                      <p className="text-xs text-slate-400 truncate">
                        {entry.department} {entry.isDemo ? '· Demo' : ''}
                      </p>
                    </div>
                  </div>
                  <p className="font-mono text-base font-bold text-amber-300 tabular-nums shrink-0">
                    {entry.chips.toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="mt-auto border-t border-violet-500/20 bg-[#070b1d]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="font-display font-bold text-lg text-white">CASINOVERSE</p>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
              <span>
                Demo Mode · Virtual Play Money Only. No real-money gambling, deposits, withdrawals, or cash-value rewards.
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-slate-300">
            <Link to="/lobby" className="hover:text-cyan-300">
              Event Games
            </Link>
            <button type="button" onClick={() => setRulesModalOpen(true)} className="hover:text-cyan-300">
              Rules & Fair Play
            </button>
            <Link to="/mood-swings" className="hover:text-cyan-300">
              Help & Mascot
            </Link>
            <Link to="/admin" className="hover:text-cyan-300">
              Organizer Console
            </Link>
          </div>
        </div>
      </footer>

      {rulesModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="cv-card rounded-2xl max-w-lg w-full p-6 space-y-4">
            <h3 className="font-display font-bold text-xl text-white">CASINOVERSE Rules & Fair Play</h3>
            <ul className="space-y-2 text-sm text-slate-300 list-disc pl-5">
              <li>All chips inside CASINOVERSE are 100% virtual play money for college fest entertainment.</li>
              <li>Every new local player receives 1,000 virtual chips exactly once upon registration.</li>
              <li>Negative chip balances and duplicate mission claims are blocked by the centralized wallet service.</li>
              <li>Demo accounts and simulated opponents are stored locally in your browser via localStorage.</li>
            </ul>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setRulesModalOpen(false)}
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-cyan-400 text-[#050816]"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
