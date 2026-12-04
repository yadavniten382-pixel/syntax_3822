import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Award, Briefcase, Clock, Crown, Flame, RotateCcw, Sparkles, Zap } from 'lucide-react';
import { useCasino } from '../context/CasinoContext';
import { INTERVIEW_QUESTIONS, InterviewChoice, InterviewQuestion, RIVAL_BRAND } from '../data/seedData';
import { soundService } from '../services/soundService';
import { Mascot3D, RivalMascot3D } from '../components/Mascot3D';

type Difficulty = 'EASY' | 'NORMAL' | 'HARD';

const DIFFICULTY_SECONDS: Record<Difficulty, number> = {
  EASY: 15,
  NORMAL: 10,
  HARD: 7,
};

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface ShuffledQuestion {
  base: InterviewQuestion;
  choices: InterviewChoice[];
}

function buildQuestionDeck(): ShuffledQuestion[] {
  return shuffleArray(INTERVIEW_QUESTIONS).map((q) => ({
    base: q,
    choices: shuffleArray(q.choices),
  }));
}

export const HireOrFirePage: React.FC = () => {
  const { currentPlayer, hireOrFireStats, recordHireOrFireResult, loginDemoPlayer } = useCasino();

  const [difficulty, setDifficulty] = useState<Difficulty>('NORMAL');
  const [phase, setPhase] = useState<'INTRO' | 'PLAYING' | 'HIRED' | 'FIRED'>('INTRO');
  const [deck, setDeck] = useState<ShuffledQuestion[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [roundNumber, setRoundNumber] = useState(1);

  const [confidence, setConfidence] = useState(100);
  const [patience, setPatience] = useState(100);
  const [timeLeft, setTimeLeft] = useState(10);
  const [wittyStreak, setWittyStreak] = useState(0);
  const [totalWittyCount, setTotalWittyCount] = useState(0);
  const [superMoveUsed, setSuperMoveUsed] = useState(false);
  const [superMoveBanner, setSuperMoveBanner] = useState(false);

  const [score, setScore] = useState(0);
  const [typedQuestion, setTypedQuestion] = useState('');
  const [reactionBox, setReactionBox] = useState<{
    reaction: string;
    oneLiner: string;
    effect: string;
    tone: 'good' | 'neutral' | 'bad';
  } | null>(null);
  const [rivalMood, setRivalMood] = useState<'smug' | 'shocked' | 'furious' | 'impressed'>('smug');
  const [candidateMood, setCandidateMood] = useState<'happy' | 'annoyed' | 'bored' | 'missed_you'>('happy');
  const [awaitingNext, setAwaitingNext] = useState(false);

  const timerRef = useRef<number | null>(null);
  const typewriterRef = useRef<number | null>(null);

  const currentQ = deck[questionIndex];
  const superMoveUnlocked = totalWittyCount >= 2 && !superMoveUsed;
  const comboReady = wittyStreak >= 2; // 3rd consecutive witty triggers 2x!

  const clearTimers = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (typewriterRef.current) {
      window.clearInterval(typewriterRef.current);
      typewriterRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const startMatch = () => {
    clearTimers();
    const freshDeck = buildQuestionDeck();
    setDeck(freshDeck);
    setQuestionIndex(0);
    setRoundNumber(1);
    setConfidence(100);
    setPatience(100);
    setWittyStreak(0);
    setTotalWittyCount(0);
    setSuperMoveUsed(false);
    setSuperMoveBanner(false);
    setScore(0);
    setReactionBox(null);
    setRivalMood('smug');
    setCandidateMood('happy');
    setAwaitingNext(false);
    setTimeLeft(DIFFICULTY_SECONDS[difficulty]);
    setPhase('PLAYING');
  };

  // Typewriter & countdown per round
  useEffect(() => {
    if (phase !== 'PLAYING' || !currentQ || awaitingNext) return;
    clearTimers();

    const fullText = currentQ.base.question;
    let charPos = 0;
    setTypedQuestion('');

    typewriterRef.current = window.setInterval(() => {
      charPos += 1;
      setTypedQuestion(fullText.slice(0, charPos));
      if (charPos >= fullText.length && typewriterRef.current) {
        window.clearInterval(typewriterRef.current);
        typewriterRef.current = null;
      }
    }, 22);

    const maxSec = DIFFICULTY_SECONDS[difficulty];
    setTimeLeft(maxSec);

    timerRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) {
            window.clearInterval(timerRef.current);
            timerRef.current = null;
          }
          handleTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearTimers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, questionIndex, roundNumber, awaitingNext]);

  const finishMatch = (won: boolean, finalScore: number) => {
    clearTimers();
    setPhase(won ? 'HIRED' : 'FIRED');
    recordHireOrFireResult(won, finalScore);
    if (won) {
      soundService.playWin();
      confetti({ particleCount: 110, spread: 80, origin: { y: 0.6 } });
    } else {
      soundService.playLoss();
    }
  };

  const advanceRound = (nextPatience: number, nextConfidence: number, updatedScore: number) => {
    if (nextPatience <= 0) {
      finishMatch(true, updatedScore + nextConfidence * 5);
      return;
    }
    if (nextConfidence <= 0) {
      finishMatch(false, updatedScore);
      return;
    }

    setAwaitingNext(true);
    setTimeout(() => {
      setAwaitingNext(false);
      setRoundNumber((r) => r + 1);
      if (questionIndex + 1 < deck.length) {
        setQuestionIndex((idx) => idx + 1);
      } else {
        setDeck(buildQuestionDeck());
        setQuestionIndex(0);
      }
    }, 1500);
  };

  const handleTimeout = () => {
    if (awaitingNext || phase !== 'PLAYING') return;
    soundService.playLoss();
    const nextConf = Math.max(0, confidence - 10);
    setConfidence(nextConf);
    setWittyStreak(0);
    setRivalMood('smug');
    setCandidateMood('annoyed');
    setReactionBox({
      reaction: `${RIVAL_BRAND.interviewerName} taps his gold watch impatiently.`,
      oneLiner: 'Silence is not an executive strategy. -10 Confidence!',
      effect: 'TIMEOUT · Candidate Confidence -10',
      tone: 'bad',
    });
    advanceRound(patience, nextConf, score);
  };

  const handleSelectChoice = (choice: InterviewChoice) => {
    if (awaitingNext || phase !== 'PLAYING') return;
    clearTimers();

    let nextPatience = patience;
    let nextConf = confidence;
    let nextScore = score;

    if (choice.tier === 'WITTY') {
      const newStreak = wittyStreak + 1;
      const isComboHit = newStreak >= 3;
      const damage = isComboHit ? 50 : 25;
      nextPatience = Math.max(0, patience - damage);
      nextScore += isComboHit ? 350 : 200;
      setWittyStreak(isComboHit ? 0 : newStreak);
      setTotalWittyCount((c) => c + 1);
      setPatience(nextPatience);
      setScore(nextScore);
      setRivalMood(isComboHit ? 'furious' : 'shocked');
      setCandidateMood('happy');
      soundService.playWin();

      setReactionBox({
        reaction: choice.reaction,
        oneLiner: choice.oneLiner,
        effect: isComboHit
          ? '3x WITTY COMBO! Double Damage (-50 Interviewer Patience)'
          : 'WITTY REPLY · Interviewer Patience -25',
        tone: 'good',
      });
    } else if (choice.tier === 'SAFE') {
      nextPatience = Math.max(0, patience - 10);
      nextScore += 100;
      setWittyStreak(0);
      setPatience(nextPatience);
      setScore(nextScore);
      setRivalMood('impressed');
      setCandidateMood('happy');
      soundService.playChip();

      setReactionBox({
        reaction: choice.reaction,
        oneLiner: choice.oneLiner,
        effect: 'SAFE REPLY · Interviewer Patience -10',
        tone: 'neutral',
      });
    } else {
      nextConf = Math.max(0, confidence - 20);
      setWittyStreak(0);
      setConfidence(nextConf);
      setRivalMood('smug');
      setCandidateMood('annoyed');
      soundService.playLoss();

      setReactionBox({
        reaction: choice.reaction,
        oneLiner: choice.oneLiner,
        effect: 'CRINGE REPLY · Candidate Confidence -20',
        tone: 'bad',
      });
    }

    advanceRound(nextPatience, nextConf, nextScore);
  };

  const handleCounterQuestion = () => {
    if (!superMoveUnlocked || awaitingNext || phase !== 'PLAYING') return;
    clearTimers();
    setSuperMoveUsed(true);
    setSuperMoveBanner(true);
    soundService.playWin();

    const nextPatience = Math.max(0, patience - 30);
    const nextConf = Math.min(100, confidence + 15);
    const nextScore = score + 300;
    setPatience(nextPatience);
    setConfidence(nextConf);
    setScore(nextScore);
    setRivalMood('furious');
    setCandidateMood('happy');

    setReactionBox({
      reaction: 'SUPER MOVE: Chipper flips the table and asks Mr. Ledger why VaultX has zero 3D fun!',
      oneLiner: 'Wait—I am the one conducting the interview here!!',
      effect: 'COUNTER-QUESTION · Patience -30 & Confidence +15',
      tone: 'good',
    });

    setTimeout(() => setSuperMoveBanner(false), 1200);
    advanceRound(nextPatience, nextConf, nextScore);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="cv-card-gold rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-amber-300">Organizer Surprise Challenge · Verbal Duel</p>
          <h2 className="font-display font-bold text-2xl text-white mt-0.5">
            Hire or Fire — Interview Showdown
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            CASINOVERSE (Chipper) vs {RIVAL_BRAND.name} ({RIVAL_BRAND.interviewerName})
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="rounded-xl bg-[#090e24] px-3.5 py-2 border border-amber-400/30">
            <span className="text-slate-400">Record: </span>
            <strong className="text-white">
              {hireOrFireStats.wins}W / {hireOrFireStats.losses}L
            </strong>
          </div>
          <div className="rounded-xl bg-[#090e24] px-3.5 py-2 border border-amber-400/30">
            <span className="text-slate-400">Best: </span>
            <strong className="text-amber-300">{hireOrFireStats.bestScore}</strong>
          </div>
        </div>
      </div>

      {!currentPlayer && (
        <div className="cv-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-300">
            Load the Demo Challenger account to save your Employee of the Month & CEO Outfit rewards!
          </span>
          <button
            type="button"
            onClick={loginDemoPlayer}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-cyan-400 text-[#050816]"
          >
            Load Demo Account
          </button>
        </div>
      )}

      {/* INTRO SCREEN */}
      {phase === 'INTRO' && (
        <div className="cv-card rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="flex items-center justify-around bg-[#080d22] rounded-2xl p-5 border border-violet-500/30">
              <div className="text-center">
                <Mascot3D mood="happy" ceoOutfit={Boolean(currentPlayer?.ceoOutfitUnlocked)} size="md" />
                <p className="text-xs font-bold text-cyan-300 mt-2">Chipper</p>
                <p className="text-[11px] text-slate-400">Candidate · CASINOVERSE</p>
              </div>
              <div className="font-display font-extrabold text-2xl text-amber-300">VS</div>
              <div className="text-center">
                <RivalMascot3D mood="smug" className="w-28 h-28" />
                <p className="text-xs font-bold text-rose-300 mt-2">{RIVAL_BRAND.interviewerName}</p>
                <p className="text-[11px] text-slate-400">Interviewer · {RIVAL_BRAND.name}</p>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-display font-bold text-xl text-white">Outwit {RIVAL_BRAND.name}</h3>
              <ul className="text-xs text-slate-300 space-y-2 list-disc pl-4 leading-relaxed">
                <li>
                  <strong className="text-emerald-300">Witty</strong> answers cut Interviewer Patience by 25. Three consecutive Witty replies deal <strong>2x Double Damage (-50)</strong>.
                </li>
                <li>
                  <strong className="text-cyan-300">Safe</strong> answers cut Patience by 10. <strong className="text-rose-300">Cringe</strong> costs 20 Confidence; <strong className="text-amber-300">Timeouts</strong> cost 10.
                </li>
                <li>
                  Unlock the <strong>Counter-Question Super Move</strong> after 2 Witty replies (1 use per match).
                </li>
                <li>
                  Drop Patience to 0 to earn <strong>Employee of the Month</strong> & Chipper’s <strong>CEO Outfit</strong>!
                </li>
              </ul>

              <div>
                <p className="text-xs font-medium text-slate-300 mb-2">Select Interview Pace</p>
                <div className="flex flex-wrap gap-2">
                  {(['EASY', 'NORMAL', 'HARD'] as Difficulty[]).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDifficulty(d)}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                        difficulty === d
                          ? 'bg-amber-400 text-[#050816] border-amber-300'
                          : 'bg-[#090e24] text-slate-200 border-violet-500/35'
                      }`}
                    >
                      {d} ({DIFFICULTY_SECONDS[d]}s)
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={startMatch}
                className="w-full sm:w-auto px-8 py-3 rounded-xl font-semibold text-sm bg-cyan-400 text-[#050816] hover:bg-cyan-300 transition-colors"
              >
                Start Interview Showdown
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ACTIVE CINEMATIC ARENA */}
      {phase === 'PLAYING' && currentQ && (
        <div
          className={`rounded-2xl border p-5 sm:p-7 space-y-6 transition-all duration-300 ${
            superMoveBanner
              ? 'bg-gradient-to-br from-amber-950/60 via-[#0d1430] to-violet-950/60 border-amber-400 shadow-[0_0_40px_rgba(245,158,11,0.35)]'
              : 'bg-gradient-to-br from-[#0c122d] via-[#120b24] to-[#1d0814] border-dotted border-amber-400/50'
          }`}
        >
          {/* Top HUD: Meters + Round + Timer */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            {/* Candidate Confidence */}
            <div className="md:col-span-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-cyan-300">Chipper · CONFIDENCE</span>
                <span className="font-mono font-bold text-white tabular-nums">{confidence}/100</span>
              </div>
              <div className="h-3 rounded-full bg-slate-900 border border-cyan-400/30 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-300"
                  style={{ width: `${confidence}%` }}
                />
              </div>
            </div>

            {/* Center Round & Countdown */}
            <div className="md:col-span-4 flex items-center justify-center gap-4">
              <div className="text-center">
                <p className="text-[11px] text-slate-400">Round</p>
                <p className="font-mono font-bold text-lg text-white tabular-nums">{roundNumber}</p>
              </div>
              <div
                className={`px-4 py-2 rounded-xl border flex items-center gap-2 font-mono font-bold text-lg tabular-nums ${
                  timeLeft <= 3
                    ? 'bg-rose-500/20 border-rose-400 text-rose-200 animate-pulse'
                    : 'bg-[#090e24] border-amber-400/40 text-amber-300'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>{timeLeft}s</span>
              </div>
              <div className="text-center">
                <p className="text-[11px] text-slate-400">Score</p>
                <p className="font-mono font-bold text-lg text-amber-300 tabular-nums">{score}</p>
              </div>
            </div>

            {/* Interviewer Patience */}
            <div className="md:col-span-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-rose-300">{RIVAL_BRAND.interviewerName} · PATIENCE</span>
                <span className="font-mono font-bold text-white tabular-nums">{patience}/100</span>
              </div>
              <div className="h-3 rounded-full bg-slate-900 border border-rose-400/30 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-rose-500 to-amber-500 transition-all duration-300"
                  style={{ width: `${patience}%` }}
                />
              </div>
            </div>
          </div>

          {/* Mascots Stage */}
          <div className="grid grid-cols-2 gap-4 items-center py-2">
            <div className="flex flex-col items-center">
              <Mascot3D
                mood={candidateMood}
                ceoOutfit={Boolean(currentPlayer?.ceoOutfitUnlocked)}
                size="lg"
              />
              <div className="mt-1 flex items-center gap-2 text-xs">
                <span className="font-semibold text-cyan-300">CASINOVERSE</span>
                {wittyStreak > 0 && (
                  <span className="inline-flex items-center gap-1 text-amber-300 font-mono">
                    <Flame className="w-3.5 h-3.5" />
                    {wittyStreak}/3 Witty
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col items-center">
              <RivalMascot3D mood={rivalMood} />
              <p className="mt-1 text-xs font-semibold text-rose-300">
                {RIVAL_BRAND.interviewerName} ({RIVAL_BRAND.name})
              </p>
            </div>
          </div>

          {/* Typewriter Question Box */}
          <div className="rounded-2xl bg-[#070b1c]/95 border border-dotted border-amber-400/45 p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-amber-300">
              <span>Topic: {currentQ.base.topic}</span>
              {comboReady && (
                <span className="inline-flex items-center gap-1 font-semibold text-cyan-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  Combo Primed: Next Witty = 2x Damage!
                </span>
              )}
            </div>
            <p className="font-display font-semibold text-lg sm:text-xl text-white min-h-[56px]">
              “{typedQuestion}”
            </p>
          </div>

          {/* Reaction Area */}
          {reactionBox && (
            <div
              className={`rounded-xl p-4 border space-y-1 ${
                reactionBox.tone === 'good'
                  ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-100'
                  : reactionBox.tone === 'bad'
                  ? 'bg-rose-500/15 border-rose-400/50 text-rose-100'
                  : 'bg-cyan-500/15 border-cyan-400/45 text-cyan-100'
              }`}
            >
              <p className="text-xs font-mono font-bold uppercase tracking-wide">{reactionBox.effect}</p>
              <p className="text-sm font-semibold">{reactionBox.reaction}</p>
              <p className="text-xs italic opacity-90">“{reactionBox.oneLiner}”</p>
            </div>
          )}

          {/* Response Cards + Counter-Question Super Move */}
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {currentQ.choices.map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  disabled={awaitingNext}
                  onClick={() => handleSelectChoice(choice)}
                  className="text-left p-4 rounded-xl bg-[#0a1028] border border-violet-400/40 hover:border-cyan-400 hover:bg-[#10193d] transition-all disabled:opacity-50 flex flex-col justify-between gap-2"
                >
                  <p className="text-sm font-medium text-white leading-snug">{choice.label}</p>
                  <span className="text-[11px] text-slate-400">Select Response →</span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                disabled={!superMoveUnlocked || awaitingNext}
                onClick={handleCounterQuestion}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                  superMoveUnlocked
                    ? 'bg-amber-400 text-[#050816] border-amber-200 hover:bg-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.4)]'
                    : 'bg-slate-900/70 text-slate-500 border-slate-700 cursor-not-allowed'
                }`}
              >
                <Zap className="w-4 h-4" />
                <span>
                  {superMoveUsed
                    ? 'Counter-Question Used'
                    : superMoveUnlocked
                    ? 'SUPER MOVE: Launch Counter-Question (-30 Patience / +15 Confidence)'
                    : `Counter-Question Locked (${totalWittyCount}/2 Witty Replies)`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setPhase('INTRO')}
                className="text-xs text-slate-400 hover:text-white"
              >
                Quit Interview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VICTORY SCREEN: YOU'RE HIRED! */}
      {phase === 'HIRED' && (
        <div className="cv-card-gold rounded-2xl p-8 text-center space-y-5">
          <div className="flex justify-center">
            <Mascot3D mood="happy" ceoOutfit size="lg" celebrate />
          </div>
          <p className="text-xs font-mono font-bold text-amber-300 tracking-widest">
            VAULTX PATIENCE DEPLETED · INTERVIEW CONQUERED
          </p>
          <h2 className="font-display font-extrabold text-4xl sm:text-5xl text-white">
            YOU’RE HIRED!
          </h2>
          <p className="text-sm text-slate-200 max-w-lg mx-auto">
            Mr. Ledger couldn’t handle CASINOVERSE’s strategy! You unlocked the{' '}
            <strong className="text-amber-300">Employee of the Month</strong> badge and Chipper’s{' '}
            <strong className="text-cyan-300">CEO Outfit</strong> across the entire platform.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <div className="rounded-xl bg-[#090e24] px-5 py-3 border border-amber-400/40">
              <p className="text-xs text-slate-400">Final Interview Score</p>
              <p className="font-mono text-2xl font-bold text-amber-300 tabular-nums">{score}</p>
            </div>
            <div className="rounded-xl bg-[#090e24] px-5 py-3 border border-cyan-400/40 flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-300" />
              <div className="text-left">
                <p className="text-xs font-bold text-white">CEO Outfit Unlocked</p>
                <p className="text-[11px] text-cyan-300">Employee of the Month</p>
              </div>
            </div>
          </div>

          <div className="pt-3 flex justify-center gap-3">
            <button
              type="button"
              onClick={startMatch}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-amber-400 text-[#050816] hover:bg-amber-300"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Rematch Mr. Ledger</span>
            </button>
          </div>
        </div>
      )}

      {/* DEFEAT SCREEN: WE'LL GET BACK TO YOU... */}
      {phase === 'FIRED' && (
        <div className="cv-card rounded-2xl p-8 text-center space-y-5 border-rose-500/45">
          <div className="flex justify-center gap-6 items-center">
            <Mascot3D mood="annoyed" size="md" />
            <RivalMascot3D mood="smug" className="w-32 h-32" />
          </div>
          <p className="text-xs font-mono font-bold text-rose-300 tracking-widest">
            CANDIDATE CONFIDENCE REACHED ZERO
          </p>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white">
            WE’LL GET BACK TO YOU…
          </h2>
          <p className="text-sm text-slate-300 max-w-lg mx-auto">
            Mr. Ledger closed the folder this time. Watch out for cringe answers and timeouts, chain Witty combos, and use your Counter-Question!
          </p>

          <div className="inline-block rounded-xl bg-[#090e24] px-5 py-3 border border-rose-400/35">
            <p className="text-xs text-slate-400">Interview Score</p>
            <p className="font-mono text-2xl font-bold text-white tabular-nums">{score}</p>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={startMatch}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-cyan-400 text-[#050816] hover:bg-cyan-300"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Rematch Now</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
