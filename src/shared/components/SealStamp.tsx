import { useId } from 'react';
import { Seal } from './Seal';

/**
 * The chamber's seal set in an ink stamp: a double ring with `label` running
 * round it and the official seal in the middle.
 */
export const SealStamp = ({ label, size = 172, className = '' }: { label: string; size?: number; className?: string }) => {
  const id = useId().replace(/:/g, '');
  return (
    <span style={{ width: size, height: size }} className={`relative block shrink-0 -rotate-[8deg] text-cobalt-deep ${className}`} aria-hidden>
      <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full">
        <defs>
          <path id={`ring-${id}`} d="M100,100 m-77,0 a77,77 0 1,1 154,0 a77,77 0 1,1 -154,0" />
        </defs>
        <circle cx="100" cy="100" r="97" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <circle cx="100" cy="100" r="91" fill="none" stroke="currentColor" strokeWidth="1" />
        <circle cx="100" cy="100" r="62" fill="none" stroke="currentColor" strokeWidth="1" />
        <text fill="currentColor" fontSize="13.5" fontWeight="800" letterSpacing="3.2" className="font-display">
          <textPath href={`#ring-${id}`} startOffset="0">
            {label}
          </textPath>
        </text>
      </svg>
      <span className="absolute inset-[23%] grid place-items-center">
        <Seal size="100%" alt="" className="opacity-95" />
      </span>
    </span>
  );
};
