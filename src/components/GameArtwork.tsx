import React, { useState } from 'react';
import { Dices } from 'lucide-react';

interface GameArtworkProps {
  src: string;
  alt: string;
  className?: string;
}

export const GameArtwork: React.FC<GameArtworkProps> = ({ src, alt, className = '' }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#0f1738] via-[#17123b] to-[#080d21] text-cyan-300/80 ${className}`}
      >
        <Dices className="w-8 h-8" />
        <span className="text-xs font-medium text-slate-300 px-3 text-center">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
      loading="lazy"
    />
  );
};
