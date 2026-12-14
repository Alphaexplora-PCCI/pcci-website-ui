import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { useCommunityPhotosViewModel } from '../viewModels/useHomeViewModel';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { RiverCutImage } from '../../../shared/components/RiverCutImage';
import { Reveal } from '../../../shared/components/Reveal';
import { formatDate } from '../../../shared/utils/format';

/** Caption set on the photo itself, bottom-left. */
const Caption = ({ text, date, lift = false }: { text: string; date: string | null; lift?: boolean }) => (
  <figcaption className={`absolute left-3 ${lift ? 'bottom-10 sm:bottom-14' : 'bottom-3 sm:bottom-4'} max-w-[85%] rounded-xl bg-paper/95 px-3 py-2 text-xs leading-snug font-semibold text-night sm:left-4 sm:text-sm`}>
    {text}
    {date ? <span className="font-normal text-slate"> · {formatDate(date)}</span> : null}
  </figcaption>
);

/**
 * IN PERSON, the chamber's own photos as a small photo essay: one large
 * river-cut photo and two offset frames with captions. Fed by the gallery
 * albums, so new event photos show up here automatically.
 */
export const CommunityPhotos = () => {
  const { communityPhotos } = useCommunityPhotosViewModel();
  const [lead, ...rest] = communityPhotos;
  if (!lead) return null;

  return (
    <section className="bg-surface py-20 sm:py-28" aria-labelledby="community-title">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            id="community-title"
            title="Our community, in person."
            intro="Seminars, outreach and fellowship nights: this is what membership looks like."
          />
          <Link to="/gallery" className="link-arrow shrink-0">
            Open the gallery <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-12 lg:gap-6">
          <Reveal className="lg:col-span-7">
            <figure className="relative">
              <RiverCutImage src={lead.src} alt={lead.caption} from={0.05} to={0.3} className="aspect-[4/3] w-full lg:aspect-auto lg:h-[540px]" objectPosition="50% 35%" />
              <Caption text={lead.caption} date={lead.date} lift />
            </figure>
          </Reveal>
          <div className="grid grid-cols-2 gap-5 lg:col-span-5 lg:h-[540px] lg:grid-cols-1 lg:grid-rows-2 lg:gap-6">
            {rest.map((p, i) => (
              <Reveal key={p.src} delay={0.08 * (i + 1)} className="h-full">
                <figure className="relative h-full overflow-hidden rounded-[22px] bg-night">
                  <img
                    src={p.src}
                    alt={p.caption}
                    loading="lazy"
                    decoding="async"
                    width={800}
                    height={600}
                    className="aspect-[4/5] w-full object-cover sm:aspect-[4/3] lg:absolute lg:inset-0 lg:aspect-auto lg:h-full"
                  />
                  <Caption text={p.caption} date={p.date} />
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
