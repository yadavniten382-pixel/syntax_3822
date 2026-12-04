import React, { useEffect, useRef, useState } from 'react';
import { ChipFlyEvent } from '../types/casino';

interface Chip3DProps {
  size?: number;
  label?: string;
  spinning?: boolean;
  className?: string;
}

export const Chip3D: React.FC<Chip3DProps> = ({
  size = 44,
  label = 'CV',
  spinning = false,
  className = '',
}) => {
  return (
    <div
      className={`perspective-900 inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <div
        className={`w-full h-full rounded-full preserve-3d relative flex items-center justify-center shadow-[0_6px_18px_rgba(245,158,11,0.35)] ${
          spinning ? 'animate-spin-chip' : ''
        }`}
        style={{
          background: 'conic-gradient(from 0deg, #f59e0b 0deg 30deg, #1e1b4b 30deg 60deg, #f59e0b 60deg 90deg, #1e1b4b 90deg 120deg, #f59e0b 120deg 150deg, #1e1b4b 150deg 180deg, #f59e0b 180deg 210deg, #1e1b4b 210deg 240deg, #f59e0b 240deg 270deg, #1e1b4b 270deg 300deg, #f59e0b 300deg 330deg, #1e1b4b 330deg 360deg)',
          border: '2px solid #fde68a',
        }}
      >
        <div
          className="rounded-full flex items-center justify-center bg-[#0b1024] border border-amber-300/70 font-display font-bold text-amber-300 tracking-tight"
          style={{
            width: Math.round(size * 0.68),
            height: Math.round(size * 0.68),
            fontSize: Math.max(9, Math.round(size * 0.27)),
          }}
        >
          {label}
        </div>
      </div>
    </div>
  );
};

export const AnimatedBalance: React.FC<{ value: number; className?: string }> = ({
  value,
  className = '',
}) => {
  const [displayValue, setDisplayValue] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    const start = prevRef.current;
    const end = value;
    if (start === end) return;

    const duration = 420;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(start + (end - start) * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        prevRef.current = end;
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value]);

  return <span className={`font-mono tabular-nums ${className}`}>{displayValue.toLocaleString()}</span>;
};

export const ChipFlyOverlay: React.FC<{ events: ChipFlyEvent[] }> = ({ events }) => {
  if (events.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed top-16 right-4 sm:right-8 z-50 flex flex-col gap-2 items-end"
    >
      {events.map((evt) => (
        <div
          key={evt.id}
          className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl border backdrop-blur-md shadow-xl transition-all duration-500 animate-bounce ${
            evt.direction === 'gain'
              ? 'bg-amber-500/15 border-amber-400/50 text-amber-200'
              : 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200'
          }`}
        >
          <Chip3D size={24} label={evt.direction === 'gain' ? '+' : '-'} spinning />
          <div className="text-xs font-medium whitespace-nowrap">
            <span className="font-mono font-bold tabular-nums">
              {evt.direction === 'gain' ? `+${evt.amount.toLocaleString()}` : `-${evt.amount.toLocaleString()}`}
            </span>{' '}
            <span className="text-slate-300">{evt.label}</span>
          </div>
        </div>
      ))}
    </div>
  );
};
