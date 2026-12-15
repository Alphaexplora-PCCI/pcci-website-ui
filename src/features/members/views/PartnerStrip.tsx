import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import type { Affiliate } from '../../../shared/models/types';
import { PartnerMark } from '../../../shared/components/PartnerMark';

/** "In partnership with": the chamber's partner institutions under the hero. */
export const PartnerStrip = ({ partners }: { partners: Affiliate[] }) =>
  partners.length === 0 ? null : (
    <section aria-labelledby="partners-title" className="border-y border-night/15 bg-white">
      <div className="container-page flex flex-col gap-6 py-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="shrink-0">
          <h2 id="partners-title" className="font-display text-xl leading-snug font-bold text-night sm:text-2xl">
            In partnership with civic &amp;
            <br className="hidden lg:block" /> government institutions
          </h2>
          <Link to="/affiliates" className="link-arrow mt-2 text-sm">
            All partners <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <ul className="no-scrollbar -mx-5 flex gap-6 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0 lg:justify-end">
          {partners.map((p) => (
            <li key={p.id} className="flex w-24 shrink-0 flex-col items-center gap-2 text-center">
              <PartnerMark partner={p} />
              <span className="line-clamp-2 text-xs leading-tight text-slate">{p.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
