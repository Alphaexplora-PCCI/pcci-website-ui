import { motion } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import type { ReactNode } from 'react';
import { siteConfig } from '../models/content/site';
import { RegisterRule } from './RegisterRule';
import { SealStamp } from './SealStamp';
import { StatStrip } from './StatStrip';

interface RegisterMastheadProps {
  /** Page name in the running head and the breadcrumb. */
  crumb: string;
  title: ReactNode;
  intro: ReactNode;
  actions?: ReactNode;
  /** Words round the seal stamp. */
  stamp: string;
  stats: { label: string; value: number | null }[];
}

/**
 * Masthead for the Directory pages, set like a chamber publication: running
 * head, title, the seal stamp, the figures, then a double rule.
 */
export const RegisterMasthead = ({ crumb, title, intro, actions, stamp, stats }: RegisterMastheadProps) => (
  <header className="bg-paper pt-28 sm:pt-32">
    <div className="container-page">
      <nav aria-label="Breadcrumb" className="sr-only">
        <Link to="/">Home</Link>
        <ChevronRight />
        <span>Directory</span>
        <ChevronRight />
        <span aria-current="page">{crumb}</span>
      </nav>
      <div className="flex items-center justify-between gap-4 border-b border-night/15 pb-3 text-[11px] font-bold tracking-[0.16em] text-slate uppercase">
        <span>
          {siteConfig.shortName} · {crumb}
        </span>
        <span className="hidden sm:inline">Marikina City · Est. {siteConfig.founded}</span>
      </div>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="flex items-center justify-between gap-10 py-10 sm:py-14"
      >
        <div className="max-w-3xl">
          <h1 className="font-display text-[44px] leading-[0.95] font-extrabold tracking-tight text-night sm:text-7xl lg:text-[84px]">{title}</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate">{intro}</p>
          {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
        </div>
        <SealStamp label={`${stamp} · EST. ${siteConfig.founded} ·`} className="hidden md:block" />
      </motion.div>
      <StatStrip stats={stats} />
      <RegisterRule />
    </div>
  </header>
);
