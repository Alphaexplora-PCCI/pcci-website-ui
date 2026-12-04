import { motion } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import type { ReactNode } from 'react';
import { Gear } from './Gear';
import { RiverWave } from './RiverWave';
import { CurrentLine } from './CurrentLine';

interface Crumb {
  label: string;
  path?: string;
}

interface PageHeaderProps {
  title: ReactNode;
  intro?: ReactNode;
  /** Breadcrumb label for the current page */
  crumb: string;
  /** Intermediate breadcrumbs between Home and the current page */
  parents?: Crumb[];
  children?: ReactNode;
  /** Background of the section that follows (for the curved edge) */
  nextBg?: string;
}

/** Night River header for every inner page: breadcrumb, display title, intro, and a stretch of The Current. */
export const PageHeader = ({ title, intro, crumb, parents = [], children, nextBg = 'var(--color-paper)' }: PageHeaderProps) => (
  <header className="relative overflow-hidden bg-night text-white">
    <Gear size={520} className="pointer-events-none absolute -right-40 -top-32 text-white/[0.04]" turns={90} />
    <div className="container-page relative pt-32 pb-8 sm:pt-40 sm:pb-10">
      <nav aria-label="Breadcrumb" className="sr-only">
        <Link to="/" className="hover:text-white">
          Home
        </Link>
        {parents.map((p) => (
          <span key={p.label} className="flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5" />
            {p.path ? (
              <Link to={p.path} className="hover:text-white">
                {p.label}
              </Link>
            ) : (
              <span>{p.label}</span>
            )}
          </span>
        ))}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate text-white/90" aria-current="page">
          {crumb}
        </span>
      </nav>
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className="max-w-3xl">
        <h1 className="font-display text-[42px] leading-[0.98] font-extrabold sm:text-6xl lg:text-7xl">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">{intro}</p>}
      </motion.div>
      {children && <div className="mt-8">{children}</div>}
    </div>
    <CurrentLine shapes={['river', 'flat']} className="relative h-10 sm:h-14" strokeWidth={2.5} />
    <RiverWave fill={nextBg} className="-mb-px" />
  </header>
);
