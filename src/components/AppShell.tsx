import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  Briefcase,
  Crown,
  Dices,
  IdCard,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Shield,
  Smile,
  Swords,
  Trophy,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useCasino } from '../context/CasinoContext';
import { soundService } from '../services/soundService';
import { AnimatedBalance, Chip3D, ChipFlyOverlay } from './Chip3D';
import { Mascot3D } from './Mascot3D';
import { PlayerAvatar } from './PlayerAvatar';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
}

const SIDEBAR_SECTIONS: { heading: string; items: NavItem[] }[] = [
  {
    heading: 'Arena Core',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
      { to: '/lobby', label: 'Game Lobby', icon: <Dices className="w-4 h-4" /> },
      { to: '/missions', label: 'Bounty Missions', icon: <Award className="w-4 h-4" /> },
      { to: '/duels', label: 'Friend Duels', icon: <Swords className="w-4 h-4" /> },
    ],
  },
  {
    heading: 'Rankings & Identity',
    items: [
      { to: '/leaderboard', label: 'Leaderboard', icon: <Trophy className="w-4 h-4" /> },
      { to: '/championship', label: 'Championship', icon: <Crown className="w-4 h-4" /> },
      { to: '/identity-card', label: 'Casino ID Card', icon: <IdCard className="w-4 h-4" /> },
      { to: '/profile', label: 'Player Profile', icon: <User className="w-4 h-4" /> },
    ],
  },
  {
    heading: 'Organizer Challenges',
    items: [
      { to: '/hire-or-fire', label: 'Hire or Fire', icon: <Briefcase className="w-4 h-4" /> },
      { to: '/mood-swings', label: 'Mood Swings 3D', icon: <Smile className="w-4 h-4" /> },
      { to: '/admin', label: 'Admin Console', icon: <Shield className="w-4 h-4" /> },
    ],
  },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    currentPlayer,
    balance,
    mascotMood,
    chipFlyEvents,
    supabaseSchemaWarning,
    logoutPlayer,
    loginDemoPlayer,
    lockBouncer,
  } = useCasino();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [muted, setMuted] = useState(() => soundService.isMuted());
  const location = useLocation();
  const navigate = useNavigate();

  const toggleSound = () => {
    const next = !muted;
    soundService.setMuted(next);
    setMuted(next);
  };

  const handleLogout = async () => {
    await logoutPlayer();
    navigate('/');
  };

  const pageTitle = (() => {
    const path = location.pathname;
    if (path === '/dashboard') return 'Player Dashboard';
    if (path === '/lobby') return 'Casino Game Lobby';
    if (path.startsWith('/games/cyber-dice')) return 'Cyber Dice';
    if (path.startsWith('/games/neon-blackjack')) return 'Neon Blackjack';
    if (path.startsWith('/games/higher-lower')) return 'Higher or Lower';
    if (path.startsWith('/games/quantum-roulette')) return 'Quantum Roulette';
    if (path === '/missions') return 'Bounty Missions & Logic Challenges';
    if (path === '/duels') return 'Friend Duels';
    if (path === '/leaderboard') return 'Live Leaderboard';
    if (path === '/championship') return 'Championship Arena';
    if (path === '/identity-card') return 'Casino Identity Card';
    if (path === '/hire-or-fire') return 'Hire or Fire — Interview Showdown';
    if (path === '/mood-swings') return 'Mood Swings — 3D Edition';
    if (path === '/profile') return 'Player Profile & Ledger';
    if (path === '/admin') return 'Organizer Admin Dashboard';
    return 'CASINOVERSE';
  })();

  return (
    <div className="min-h-screen bg-[#050816] text-slate-100 flex">
      <ChipFlyOverlay events={chipFlyEvents} />

      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#080d20] border-r border-violet-500/20 z-30">
        <div className="h-16 px-5 flex items-center justify-between border-b border-violet-500/20">
          <Link to="/" className="font-display font-bold text-lg tracking-tight text-white whitespace-nowrap">
            CASINOVERSE
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {SIDEBAR_SECTIONS.map((section) => (
            <div key={section.heading}>
              <p className="px-3 mb-2 text-xs font-medium text-slate-400">{section.heading}</p>
              <div className="space-y-1">
                {section.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-violet-600/20 text-cyan-300 border border-dotted border-cyan-400/50'
                          : 'text-slate-300 hover:bg-white/5 hover:text-white border border-transparent'
                      }`
                    }
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* Mascot Mood Mini Preview in Sidebar */}
        <div className="p-3 border-t border-violet-500/20">
          <Link
            to="/mood-swings"
            className="flex items-center gap-3 p-2.5 rounded-xl bg-[#0d1430] border border-dotted border-violet-500/35 hover:border-cyan-400/50 transition-colors"
          >
            <Mascot3D
              mood={mascotMood}
              ceoOutfit={Boolean(currentPlayer?.ceoOutfitUnlocked)}
              size="sm"
              interactiveTilt={false}
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">Chipper</p>
              <p className="text-xs text-cyan-300 capitalize truncate">
                Mood: {mascotMood.replace('_', ' ')}
              </p>
            </div>
          </Link>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[82vw] bg-[#080d20] border-r border-violet-500/30 flex flex-col h-full z-10">
            <div className="h-14 px-4 flex items-center justify-between border-b border-violet-500/20">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="font-display font-bold text-lg text-white"
              >
                CASINOVERSE
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-slate-300 hover:text-white"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
              {SIDEBAR_SECTIONS.map((section) => (
                <div key={section.heading}>
                  <p className="px-3 mb-1.5 text-xs font-medium text-slate-400">{section.heading}</p>
                  <div className="space-y-1">
                    {section.items.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => setMobileMenuOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                            isActive
                              ? 'bg-violet-600/20 text-cyan-300 border border-dotted border-cyan-400/50'
                              : 'text-slate-300 hover:bg-white/5'
                          }`
                        }
                      >
                        {item.icon}
                        <span>{item.label}</span>
                      </NavLink>
                    ))}
                  </div>
                </div>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 pb-16 lg:pb-0">
        {/* Compact Top Header */}
        <header className="sticky top-0 z-20 h-14 sm:h-16 bg-[#070b1d]/90 backdrop-blur-md border-b border-violet-500/20 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-display font-semibold text-base sm:text-lg text-white truncate">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={lockBouncer}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-amber-400/35 text-amber-200 hover:bg-amber-500/10 transition-colors whitespace-nowrap"
              title="Trigger The Bouncer security gate"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Bouncer Gate</span>
            </button>

            <button
              type="button"
              onClick={toggleSound}
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
              aria-label={muted ? 'Unmute game audio' : 'Mute game audio'}
              title={muted ? 'Unmute audio' : 'Mute audio'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {currentPlayer ? (
              <>
                <Link
                  to="/profile"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0e1633] border border-dotted border-amber-400/50 hover:border-amber-300 transition-colors"
                  title="Virtual Chip Balance (Play Money Only)"
                >
                  <Chip3D size={22} label="CV" />
                  <AnimatedBalance value={balance} className="text-sm font-bold text-amber-300" />
                </Link>

                <Link
                  to="/profile"
                  className="hidden sm:flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-lg hover:bg-white/5 transition-colors"
                >
                  <PlayerAvatar
                    avatarId={currentPlayer.avatarId}
                    name={currentPlayer.fullName}
                    size="sm"
                    ceoCrown={currentPlayer.ceoOutfitUnlocked}
                  />
                  <div className="text-left leading-tight">
                    <p className="text-xs font-semibold text-white truncate max-w-[110px]">
                      {currentPlayer.username}
                    </p>
                    <p className="text-[11px] text-slate-400 font-mono">{currentPlayer.casinoId}</p>
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-white/5 transition-colors"
                  title="Log out"
                  aria-label="Log out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    loginDemoPlayer();
                    navigate('/dashboard');
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-400 text-[#050816] hover:bg-cyan-300 transition-colors whitespace-nowrap"
                >
                  Demo Quick Play
                </button>
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border border-violet-400/40 text-slate-200 hover:bg-white/5 transition-colors whitespace-nowrap"
                >
                  Sign In
                </Link>
              </div>
            )}
          </div>
        </header>

        {/* Page Viewport */}
        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {supabaseSchemaWarning && (
            <div className="mb-5 rounded-xl bg-amber-500/15 border border-amber-400/50 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-200">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
              <span>{supabaseSchemaWarning}</span>
            </div>
          )}
          {children}
        </main>
      </div>

      {/* Mobile Compact Bottom Navigation Bar (<= 15% height) */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-[#070b1d]/95 backdrop-blur-md border-t border-violet-500/25 grid grid-cols-5"
      >
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-0.5 text-[11px] ${
              isActive ? 'text-cyan-300' : 'text-slate-400'
            }`
          }
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Home</span>
        </NavLink>
        <NavLink
          to="/lobby"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-0.5 text-[11px] ${
              isActive ? 'text-cyan-300' : 'text-slate-400'
            }`
          }
        >
          <Dices className="w-4 h-4" />
          <span>Games</span>
        </NavLink>
        <NavLink
          to="/hire-or-fire"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-0.5 text-[11px] ${
              isActive ? 'text-amber-300' : 'text-slate-400'
            }`
          }
        >
          <Briefcase className="w-4 h-4" />
          <span>Interview</span>
        </NavLink>
        <NavLink
          to="/mood-swings"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-0.5 text-[11px] ${
              isActive ? 'text-cyan-300' : 'text-slate-400'
            }`
          }
        >
          <Smile className="w-4 h-4" />
          <span>Mascot</span>
        </NavLink>
        <NavLink
          to="/leaderboard"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-0.5 text-[11px] ${
              isActive ? 'text-cyan-300' : 'text-slate-400'
            }`
          }
        >
          <Trophy className="w-4 h-4" />
          <span>Ranks</span>
        </NavLink>
      </nav>
    </div>
  );
};
