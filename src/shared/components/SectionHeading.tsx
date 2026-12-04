import type { ReactNode } from 'react';

interface SectionHeadingProps {
  title: ReactNode;
  intro?: ReactNode;
  dark?: boolean;
  align?: 'left' | 'center';
  id?: string;
  className?: string;
}

/** Display title + optional intro. Opens every section — no small label above it. */
export const SectionHeading = ({ title, intro, dark = false, align = 'left', id, className = '' }: SectionHeadingProps) => (
  <div className={`${align === 'center' ? 'mx-auto text-center' : ''} max-w-2xl ${className}`}>
    <h2 id={id} className={`text-[34px] leading-[1.02] font-extrabold sm:text-5xl ${dark ? 'text-white' : 'text-night'}`}>
      {title}
    </h2>
    {intro && <p className={`mt-5 text-base leading-relaxed sm:text-lg ${dark ? 'text-white/75' : 'text-slate'}`}>{intro}</p>}
  </div>
);
