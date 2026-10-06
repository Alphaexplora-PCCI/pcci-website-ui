import type { SiteConfig } from '../../../shared/models/types';
import { Seal } from '../../../shared/components/Seal';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { Reveal } from '../../../shared/components/Reveal';

/** Who we are + key facts. */
export const AboutOverview = ({ siteConfig }: { siteConfig: SiteConfig }) => {
  const facts = [
    { k: 'Registered name', v: siteConfig.legalName },
    { k: 'Founded', v: String(siteConfig.founded) },
    { k: 'Affiliation', v: 'Philippine Chamber of Commerce and Industry (PCCI)' },
    { k: 'Coverage', v: 'Marikina City, Metro Manila' },
  ];
  return (
    <section className="bg-white py-20 sm:py-24" aria-labelledby="overview-title">
      <div className="container-page grid gap-12 lg:grid-cols-12">
        <Reveal className="lg:col-span-7">
          <SectionHeading id="overview-title" eyebrow="Who we are" title="A chamber for every business in Marikina." />
          <div className="mt-6 space-y-4 text-base leading-relaxed text-slate sm:text-lg">
            <p>
              PCCI New Marikina is the local chapter of the Philippine Chamber of Commerce and Industry, the country’s
              largest business organisation. Since {siteConfig.founded}, we have brought together the entrepreneurs,
              executives and professionals of Marikina — the Shoe Capital of the Philippines.
            </p>
            <p>
              We give members a place to meet, learn and speak with one voice: through general membership meetings,
              seminars with government partners, advocacy on local business concerns, and community programmes.
            </p>
          </div>
        </Reveal>
        <Reveal className="lg:col-span-5" delay={0.08}>
          <div className="rounded-2xl border border-line bg-surface p-7">
            <div className="flex items-center gap-4 border-b border-line pb-6">
              <span className="rounded-full bg-white p-1 shadow-sm">
                <Seal size={72} />
              </span>
              <div>
                <p className="text-lg font-bold text-navy-900">PCCI New Marikina</p>
                <p className="text-sm text-slate">{siteConfig.filipinoLine}</p>
              </div>
            </div>
            <dl className="mt-6 space-y-4">
              {facts.map((f) => (
                <div key={f.k}>
                  <dt className="text-xs font-semibold tracking-wide text-slate uppercase">{f.k}</dt>
                  <dd className="mt-0.5 font-semibold text-ink">{f.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
