import { motion } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import type { ReactNode } from 'react';
import { Gear } from './Gear';
import { RiverWave } from './RiverWave';
import { RiverLine } from './RiverLine';

interface PageHeaderProps {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  /** Breadcrumb label for the current page */
  crumb: string;
  children?: ReactNode;
  /** Background of the section that follows (for the curved edge) */
  nextBg?: string;
}

/** Consistent navy header for every inner page: breadcrumb, title, intro. */
export const PageHeader = ({ eyebrow, title, intro, crumb, children, nextBg = 'var(--color-white, #fff)' }: PageHeaderProps) => (
  <header className="relative overflow-hidden bg-navy-900 text-white">
    <Gear size={520} className="pointer-events-none absolute -right-40 -top-32 text-white/[0.04]" turns={90} />
    <div className="container-page relative pb-14 pt-32 sm:pb-20 sm:pt-40">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-sm text-white/60">
        <Link to="/" className="hover:text-white">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-white/90" aria-current="page">
          {crumb}
        </span>
      </nav>
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className="max-w-3xl">
        <p className="eyebrow flex items-center gap-3 text-gold-400">
          <RiverLine className="w-8" />
          {eyebrow}
        </p>
        <h1 className="mt-4 text-4xl leading-[1.08] font-extrabold sm:text-5xl lg:text-[56px]">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">{intro}</p>}
      </motion.div>
      {children && <div className="mt-8">{children}</div>}
    </div>
    <RiverWave fill={nextBg} className="-mb-px" />
  </header>
);
