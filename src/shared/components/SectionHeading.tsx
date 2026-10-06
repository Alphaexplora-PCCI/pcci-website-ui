import type { ReactNode } from 'react';
import { RiverLine } from './RiverLine';

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  dark?: boolean;
  align?: 'left' | 'center';
  id?: string;
  className?: string;
}

/** Eyebrow + title + optional intro. Used to open every section. */
export const SectionHeading = ({ eyebrow, title, intro, dark = false, align = 'left', id, className = '' }: SectionHeadingProps) => (
  <div className={`${align === 'center' ? 'mx-auto text-center' : ''} max-w-2xl ${className}`}>
    <p className={`eyebrow flex items-center gap-3 ${align === 'center' ? 'justify-center' : ''} ${dark ? 'text-gold-400' : 'text-royal-600'}`}>
      <RiverLine className="w-8" />
      {eyebrow}
    </p>
    <h2 id={id} className={`mt-4 text-3xl leading-tight font-bold sm:text-4xl ${dark ? 'text-white' : 'text-navy-900'}`}>
      {title}
    </h2>
    {intro && <p className={`mt-4 text-base leading-relaxed sm:text-lg ${dark ? 'text-white/70' : 'text-slate'}`}>{intro}</p>}
  </div>
);
