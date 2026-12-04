import React, { useState } from 'react';
import { Clock, Eye, Flame, MousePointerClick, Smile, Sparkles } from 'lucide-react';
import { useCasino } from '../context/CasinoContext';
import { MascotMood } from '../types/casino';
import { Mascot3D } from '../components/Mascot3D';

const MOOD_DETAILS: Array<{
  id: MascotMood;
  title: string;
  trigger: string;
  sampleLine: string;
}> = [
  {
    id: 'happy',
    title: 'HAPPY',
    trigger: 'Default mood & active wins',
    sampleLine: 'Welcome to the arena! Pick a table and stack those virtual chips.',
  },
  {
    id: 'bored',
    title: 'BORED',
    trigger: '15 seconds without mousemove, keydown, or scroll',
    sampleLine: '15 seconds of silence... even Mr. Ledger moves faster than that!',
  },
  {
    id: 'missed_you',
    title: 'MISSED YOU',
    trigger: 'Browser tab switch return (document.visibilitychange)',
    sampleLine: 'Welcome back! I watched the tables while you checked another tab.',
  },
  {
    id: 'annoyed',
    title: 'ANNOYED',
    trigger: 'Runaway Button chase event via triggerMascotMood("annoyed")',
    sampleLine: 'Hey! Quit chasing that Runaway Button and focus on the chips!',
  },
];

export const MoodSwingsPage: React.FC = () => {
  const {
    currentPlayer,
    mascotMood,
    mascotMessage,
    inactivitySecondsLeft,
    triggerMascotMood,
    resetInactivityTimer,
    lockBouncer,
  } = useCasino();

  const [previewCeo, setPreviewCeo] = useState(false);

  const ceoActive = Boolean(currentPlayer?.ceoOutfitUnlocked) || previewCeo;

  const fireRunawayIntegrationEvent = () => {
    window.dispatchEvent(
      new CustomEvent('casinoverse:runaway-button', {
        detail: { message: 'Hey! Quit chasing that Runaway Button and focus on the chips!' },
      })
    );
  };

  return (
    <div className="space-y-6">
      <div className="cv-card-cyan rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-cyan-300">Organizer Surprise Challenge · 3D Edition</p>
          <h2 className="font-display font-bold text-2xl text-white mt-0.5">
            Mood Swings — Reactive 3D Mascot
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            Chipper reacts in real time to your activity, browser tab switches, and external Runaway Button events.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#090e24] px-3.5 py-2 border border-cyan-400/35 text-xs">
            <span className="text-slate-400">Idle Timer: </span>
            <span className="font-mono font-bold text-cyan-300 tabular-nums">{inactivitySecondsLeft}s</span>
          </div>
          <button
            type="button"
            onClick={() => setPreviewCeo((p) => !p)}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-amber-400/45 text-amber-300 hover:bg-amber-500/10"
          >
            {ceoActive ? 'CEO Outfit: ON' : 'Preview CEO Outfit'}
          </button>
        </div>
      </div>

      {/* Main 3D Showcase Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 cv-card rounded-2xl p-6 sm:p-8 flex flex-col items-center text-center justify-center gap-6">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-cyan-300">
            <Smile className="w-4 h-4" />
            <span>CURRENT MOOD: {mascotMood.replace('_', ' ').toUpperCase()}</span>
          </div>

          <Mascot3D
            mood={mascotMood}
            ceoOutfit={ceoActive}
            size="lg"
            celebrate={mascotMood === 'missed_you'}
          />

          <div className="max-w-md rounded-2xl bg-[#090e24] border border-dotted border-cyan-400/45 px-5 py-4">
            <p className="text-sm sm:text-base font-medium text-white">“{mascotMessage}”</p>
          </div>

          <p className="text-xs text-slate-400">
            Tip: Hover over Chipper to test live CSS 3D <code className="text-cyan-300">rotateY</code> perspective tilt.
          </p>
        </div>

        {/* Interactive Triggers & Integration Controls */}
        <div className="lg:col-span-5 space-y-4">
          <div className="cv-card rounded-2xl p-5 space-y-3">
            <h3 className="font-display font-bold text-base text-white">Test All Four Moods</h3>
            <div className="grid grid-cols-2 gap-2.5">
              {MOOD_DETAILS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => triggerMascotMood(m.id, m.sampleLine)}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    mascotMood === m.id
                      ? 'bg-cyan-400/15 border-cyan-400 text-white'
                      : 'bg-[#090e24] border-violet-500/30 text-slate-300 hover:border-cyan-400/50'
                  }`}
                >
                  <p className="font-display font-bold text-xs text-cyan-300">{m.title}</p>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{m.trigger}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Live Automatic Listener Specs */}
          <div className="cv-card rounded-2xl p-5 space-y-3">
            <h3 className="font-display font-bold text-base text-white">Live Mood Listeners Active</h3>
            <div className="space-y-2.5 text-xs text-slate-300">
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">15-Second Inactivity Detector (Bored)</p>
                  <p className="text-slate-400">
                    Stop moving your mouse, scrolling, or typing for 15s ({inactivitySecondsLeft}s left). Moving restores Happy.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Eye className="w-4 h-4 text-violet-300 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Tab Switch Detector (Missed You)</p>
                  <p className="text-slate-400">
                    Uses <code className="text-cyan-300">document.visibilitychange</code>. Switch to another browser tab and return to trigger.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Flame className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Runaway Button Integration Hook (Annoyed)</p>
                  <p className="text-slate-400">
                    Exposes global <code className="text-cyan-300">window.triggerMascotMood('annoyed')</code> and listens to{' '}
                    <code className="text-cyan-300">casinoverse:runaway-button</code>. (Drop 1 button behavior itself is external.)
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={fireRunawayIntegrationEvent}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-rose-500/20 border border-rose-400/50 text-rose-200 hover:bg-rose-500/30"
              >
                <MousePointerClick className="w-3.5 h-3.5" />
                <span>Emit Runaway Button Event</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  resetInactivityTimer();
                  triggerMascotMood('happy');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-cyan-400/15 border border-cyan-400/45 text-cyan-200 hover:bg-cyan-400/25"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Reset to Happy</span>
              </button>
              <button
                type="button"
                onClick={lockBouncer}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-amber-400/15 border border-amber-400/45 text-amber-200 hover:bg-amber-400/25"
              >
                <span>Test Bouncer Gate</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
