import React from 'react';
import { AVATAR_OPTIONS } from '../data/seedData';

interface PlayerAvatarProps {
  avatarId: string;
  name: string;
  size?: 'sm' | 'md' | 'lg';
  ceoCrown?: boolean;
}

export const PlayerAvatar: React.FC<PlayerAvatarProps> = ({
  avatarId,
  name,
  size = 'md',
  ceoCrown = false,
}) => {
  const preset = AVATAR_OPTIONS.find((a) => a.id === avatarId) ?? AVATAR_OPTIONS[0];
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const sizeClass =
    size === 'sm' ? 'w-8 h-8 text-xs' : size === 'lg' ? 'w-16 h-16 text-xl' : 'w-10 h-10 text-sm';

  return (
    <div
      className={`relative rounded-xl bg-gradient-to-br ${preset.bg} border border-white/15 flex items-center justify-center font-display font-bold tracking-tight shrink-0 ${sizeClass}`}
      style={{ color: preset.color }}
    >
      {initials || preset.monogram}
      {ceoCrown && (
        <span
          title="Employee of the Month · CEO Unlocked"
          className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-amber-400 text-[#050816] text-[9px] font-bold flex items-center justify-center border border-amber-200"
        >
          ★
        </span>
      )}
    </div>
  );
};
