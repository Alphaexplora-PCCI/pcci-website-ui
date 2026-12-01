import { ArrowRight, Check } from 'lucide-react';
import { Link } from 'react-router';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { Reveal } from '../../../shared/components/Reveal';

const POINTS = [
  'Local chapter of the Philippine Chamber of Commerce and Industry',
  'A voice for MSMEs before the city and national agencies',
  'Seminars and programmes with government and industry partners',
];

/** Short "who we are" with a link to the About page. */
export const AboutSnapshot = () => (
  <section className="bg-white py-20 sm:py-24" aria-labelledby="about-snapshot-title">
    <div className="mx-auto grid w-full max-w-[1200px] gap-12 px-5 sm:px-8 lg:grid-cols-12">
      <Reveal className="lg:col-span-5">
        <SectionHeading id="about-snapshot-title" eyebrow="About the chamber" title="The organised voice of Marikina’s business community." />
      </Reveal>
      <Reveal className="lg:col-span-7" delay={0.08}>
        <p className="text-base leading-relaxed text-slate sm:text-lg">
          Since 2013, PCCI New Marikina has brought together the makers, merchants, professionals and institutions of the
          country’s Shoe Capital — so that every enterprise, from micro to large, can grow responsibly.
        </p>
        <ul className="mt-6 space-y-3">
          {POINTS.map((p) => (
            <li key={p} className="flex gap-3 text-[15px] text-ink">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gold-400 text-navy-900">
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
              {p}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
          <Link to="/about" className="link-arrow">Mission, vision & history <ArrowRight className="h-4 w-4" /></Link>
          <Link to="/about#leadership" className="link-arrow">Board & committees <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </Reveal>
    </div>
  </section>
);
