import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { StatCounter } from '../../../shared/components/StatCounter';
import { Reveal } from '../../../shared/components/Reveal';

interface AboutSnapshotProps {
  stats: { value: number; label: string; plain?: boolean }[];
}

/** Short "who we are" with three facts and a link to the About page. */
export const AboutSnapshot = ({ stats }: AboutSnapshotProps) => (
  <section className="bg-white py-20 sm:py-28" aria-labelledby="about-snapshot-title">
    <div className="container-page grid gap-12 lg:grid-cols-12">
      <Reveal className="lg:col-span-5">
        <SectionHeading id="about-snapshot-title" eyebrow="About the chamber" title="The organised voice of Marikina’s business community." />
      </Reveal>
      <Reveal className="lg:col-span-7" delay={0.08}>
        <div className="space-y-4 text-base leading-relaxed text-slate sm:text-lg">
          <p>
            PCCI New Marikina is the local chapter of the Philippine Chamber of Commerce and Industry. Since 2013 it has
            brought together the makers, merchants and professionals of the country’s Shoe Capital.
          </p>
          <p>
            Members meet regularly, learn from government and industry partners, and work together on the issues that
            matter to local enterprise — from ease of doing business to peace and order.
          </p>
        </div>
        <dl className="mt-10 grid grid-cols-1 gap-6 border-t border-line pt-8 sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <StatCounter value={s.value} plain={s.plain} className="block text-4xl font-extrabold text-navy-900" />
                <span className="mt-1 block text-sm text-slate">{s.label}</span>
              </dd>
            </div>
          ))}
        </dl>
        <Link to="/about" className="link-arrow mt-8">
          More about the chamber <ArrowRight className="h-4 w-4" />
        </Link>
      </Reveal>
    </div>
  </section>
);
