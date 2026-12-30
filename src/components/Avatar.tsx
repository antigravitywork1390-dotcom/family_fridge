import { useState } from 'react';
import type { Member } from '../types';

interface AvatarProps {
  member: Member;
  sizeClass?: string;
}

export function Avatar({ member, sizeClass = 'w-12 h-12' }: AvatarProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !member.avatar) {
    return (
      <div
        className={`${sizeClass} rounded-full ${member.bgClass} ${member.accentClass} border-2 border-light-surface-container-lowest shadow-sm shrink-0 flex items-center justify-center font-headline text-title-md select-none`}
        aria-label={member.shortName}
      >
        {member.shortName.slice(0, 1)}
      </div>
    );
  }

  return (
    <img
      src={member.avatar}
      alt={member.shortName}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClass} rounded-full object-cover border-2 border-light-surface-container-lowest shadow-sm shrink-0`}
    />
  );
}
