import React, { useEffect, useRef, useState } from 'react';
import { Lock, ShieldAlert, ShieldCheck, Sparkles, Unlock } from 'lucide-react';
import { soundService } from '../services/soundService';
import { Mascot3D } from './Mascot3D';

interface BouncerRiddle {
  id: string;
  question: string;
  hint: string;
  acceptedAnswers: string[];
  displayAnswer: string;
}

const BOUNCER_RIDDLES: BouncerRiddle[] = [
  {
    id: 'riddle-chips',
    question:
      'You start CASINOVERSE with one thousand of me, I spin like gold, yet I cannot buy a single coffee on campus. What am I?',
    hint: 'It is the virtual currency used at every table (starts with V or C).',
    acceptedAnswers: ['chip', 'chips', 'virtual chip', 'virtual chips', 'play money', 'virtual play money'],
    displayAnswer: 'Virtual Chips',
  },
  {
    id: 'riddle-roulette',
    question:
      'I spin in circles of red, black, and green, yet never get dizzy on the Quantum screen. What am I?',
    hint: 'One of the four core CASINOVERSE tables (starts with R or Q).',
    acceptedAnswers: ['roulette', 'quantum roulette', 'roulette wheel', 'wheel'],
    displayAnswer: 'Quantum Roulette',
  },
  {
    id: 'riddle-ledger',
    question:
      'I wear a gold monocle, run rival VaultX, and lose my patience whenever Chipper drops a witty comeback. Who am I?',
    hint: 'Your opponent in Hire or Fire — Mr. ______.',
    acceptedAnswers: ['mr ledger', 'ledger', 'mr. ledger', 'mister ledger'],
    displayAnswer: 'Mr. Ledger',
  },
  {
    id: 'riddle-blackjack',
    question:
      'I deal obsidian cards in Neon mode where 21 is perfection and going over makes you bust. What game am I?',
    hint: 'Classic 21 card table in the CASINOVERSE lobby.',
    acceptedAnswers: ['blackjack', 'neon blackjack', '21'],
    displayAnswer: 'Neon Blackjack',
  },
];

const WRONG_REJECTION_LINES: string[] = [
  'Nice try, VaultX spy! Did Mr. Ledger send you with a spreadsheet?',
  'Access denied! Even my bored mood knows that is not the right answer.',
  'Nope! These security shades see right through that bluff. Try again!',
  'Velvet rope stays locked! Brush up on CASINOVERSE before stepping in.',
];

function normalizeInput(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

interface BouncerGateProps {
  ceoUnlocked?: boolean;
  onUnlock: () => void;
}

export const BouncerGate: React.FC<BouncerGateProps> = ({ ceoUnlocked = false, onUnlock }) => {
  const [riddleIndex, setRiddleIndex] = useState(() => Math.floor(Math.random() * BOUNCER_RIDDLES.length));
  const [answer, setAnswer] = useState('');
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [statusLine, setStatusLine] = useState(
    'Hold it right there! Since the VaultX takeover, I work security at the door. Answer my CASINOVERSE riddle to pass.'
  );
  const [statusTone, setStatusTone] = useState<'neutral' | 'error' | 'locked' | 'welcome'>('neutral');
  const [steppingAside, setSteppingAside] = useState(false);

  const countdownRef = useRef<number | null>(null);
  const riddle = BOUNCER_RIDDLES[riddleIndex];
  const isLockedOut = lockoutSeconds > 0;

  useEffect(() => {
    return () => {
      if (countdownRef.current) {
        window.clearInterval(countdownRef.current);
      }
    };
  }, []);

  const startLockoutTimer = () => {
    if (countdownRef.current) {
      window.clearInterval(countdownRef.current);
    }
    setLockoutSeconds(15);
    countdownRef.current = window.setInterval(() => {
      setLockoutSeconds((prev) => {
        if (prev <= 1) {
          if (countdownRef.current) {
            window.clearInterval(countdownRef.current);
            countdownRef.current = null;
          }
          setWrongAttempts(0);
          setStatusTone('neutral');
          setStatusLine('Timeout over! Let us try another CASINOVERSE security check.');
          setRiddleIndex((idx) => (idx + 1) % BOUNCER_RIDDLES.length);
          setAnswer('');
          setShowHint(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLockedOut || steppingAside) return;

    const cleaned = normalizeInput(answer);
    if (!cleaned) return;

    const isCorrect = riddle.acceptedAnswers.some(
      (accepted) => cleaned === accepted || cleaned.includes(accepted)
    );

    if (isCorrect) {
      soundService.playWin();
      setStatusTone('welcome');
      setStatusLine(
        `Spot on (${riddle.displayAnswer})! Velvet rope lifted — welcome to CASINOVERSE, watch out for VaultX spies!`
      );
      setSteppingAside(true);
      window.setTimeout(() => {
        onUnlock();
      }, 950);
      return;
    }

    // Wrong answer handling
    soundService.playLoss();
    const nextWrong = wrongAttempts + 1;
    setWrongAttempts(nextWrong);
    setAnswer('');

    if (nextWrong >= 3) {
      setStatusTone('locked');
      setStatusLine(
        'Three strikes! Take 15 seconds in the lobby timeout corner — no VaultX infiltrators allowed!'
      );
      startLockoutTimer();
    } else {
      const line = WRONG_REJECTION_LINES[(nextWrong - 1) % WRONG_REJECTION_LINES.length];
      setStatusTone('error');
      setStatusLine(line);
    }
  };

  const mascotMood =
    statusTone === 'welcome' ? 'happy' : statusTone === 'error' || statusTone === 'locked' ? 'annoyed' : 'happy';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bouncer-title"
      className="fixed inset-0 z-50 bg-[#040714]/95 backdrop-blur-lg flex items-center justify-center p-4 overflow-y-auto"
    >
      {/* Atmospheric background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 left-1/3 w-96 h-96 rounded-full bg-violet-700/20 blur-[130px]"
      />

      <div className="relative w-full max-w-2xl cv-card-cyan rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
        {/* Top Security Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyan-400/20 pb-4">
          <div className="flex items-center gap-2.5">
            {steppingAside ? (
              <Unlock className="w-5 h-5 text-emerald-300" />
            ) : (
              <Lock className="w-5 h-5 text-amber-300" />
            )}
            <div>
              <p className="text-xs font-mono font-bold text-amber-300">
                POST-TAKEOVER SECURITY · THE BOUNCER
              </p>
              <h2 id="bouncer-title" className="font-display font-bold text-xl sm:text-2xl text-white">
                CASINOVERSE VIP Door Check
              </h2>
            </div>
          </div>

          <div className="font-mono text-xs px-3 py-1.5 rounded-lg bg-[#090e24] border border-violet-500/35 text-slate-200">
            Wrong Attempts:{' '}
            <span className={wrongAttempts > 0 ? 'text-rose-300 font-bold' : 'text-cyan-300 font-bold'}>
              {wrongAttempts}/3
            </span>
          </div>
        </div>

        {/* Mascot Security Guard + Velvet Rope Stage */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center bg-[#070c1f] rounded-2xl p-5 border border-dotted border-violet-500/35 overflow-hidden">
          <div
            className={`sm:col-span-5 flex flex-col items-center justify-center transition-all duration-700 ${
              steppingAside ? 'translate-x-12 rotate-6 opacity-80 scale-95' : ''
            }`}
          >
            <Mascot3D
              mood={mascotMood}
              ceoOutfit={ceoUnlocked}
              bouncerShades
              size="lg"
              celebrate={steppingAside}
            />
            <span className="mt-1 text-[11px] font-mono text-amber-300">
              {steppingAside ? 'DOOR OPENED' : 'CHIPPER · HEAD OF SECURITY'}
            </span>
          </div>

          <div className="sm:col-span-7 space-y-3">
            <div
              className={`rounded-xl p-3.5 border text-xs sm:text-sm leading-relaxed ${
                statusTone === 'welcome'
                  ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-100'
                  : statusTone === 'locked' || statusTone === 'error'
                  ? 'bg-rose-500/15 border-rose-400/50 text-rose-100'
                  : 'bg-[#0b122b] border-cyan-400/35 text-slate-200'
              }`}
            >
              “{statusLine}”
            </div>

            {isLockedOut ? (
              <div className="rounded-xl bg-rose-950/50 border border-rose-400/60 p-4 text-center space-y-1.5">
                <p className="text-xs font-mono text-rose-200 flex items-center justify-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" />
                  <span>SECURITY LOCKOUT ACTIVE</span>
                </p>
                <p className="font-mono font-extrabold text-3xl text-white tabular-nums">
                  {lockoutSeconds}s
                </p>
                <p className="text-xs text-rose-200/80">
                  Gate reopens automatically when the countdown hits zero.
                </p>
              </div>
            ) : (
              <div className="rounded-xl bg-[#0c1433] border border-amber-400/40 p-4 space-y-2">
                <p className="text-[11px] font-mono text-amber-300">SECURITY RIDDLE</p>
                <p className="font-display font-semibold text-base text-white leading-snug">
                  “{riddle.question}”
                </p>
                {showHint && <p className="text-xs text-cyan-300 pt-1">Hint: {riddle.hint}</p>}
              </div>
            )}
          </div>
        </div>

        {/* Answer Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              autoFocus
              disabled={isLockedOut || steppingAside}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder={isLockedOut ? `Locked for ${lockoutSeconds}s...` : 'Type your answer here...'}
              className="flex-1 rounded-xl bg-[#080d22] border border-violet-500/40 px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-400 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isLockedOut || steppingAside || !answer.trim()}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-cyan-400 text-[#050816] hover:bg-cyan-300 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Verify & Enter</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <button
              type="button"
              disabled={isLockedOut || steppingAside}
              onClick={() => setShowHint((h) => !h)}
              className="text-cyan-300 hover:text-cyan-200 disabled:opacity-40"
            >
              {showHint ? 'Hide Hint' : 'Need a Hint?'}
            </button>
            <button
              type="button"
              disabled={isLockedOut || steppingAside}
              onClick={() => {
                setRiddleIndex((idx) => (idx + 1) % BOUNCER_RIDDLES.length);
                setShowHint(false);
                setAnswer('');
              }}
              className="inline-flex items-center gap-1 text-slate-300 hover:text-white disabled:opacity-40"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Switch Riddle</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
