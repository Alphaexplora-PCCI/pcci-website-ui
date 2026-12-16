import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { useLatestNewsViewModel } from '../viewModels/useHomeViewModel';
import { LatestBox, OverlayStory } from '../../../shared/components/NewsCards';
import { Reveal } from '../../../shared/components/Reveal';

/**
 * FROM THE CHAMBER, set like a news site's front block: a small masthead
 * (section name, today's date, the link to all news), the lead story in a big
 * picture, two more stories beside it, and the latest headlines in a box.
 */
export const LatestNews = () => {
  const vm = useLatestNewsViewModel();
  if (!vm.isLoading && !vm.lead) return null;

  return (
    <section className="bg-white py-20 sm:py-24" aria-labelledby="news-title">
      <div className="container-page">
        {/* Section masthead */}
        <div className="flex flex-col gap-3 border-b-[3px] border-night pb-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <h2 id="news-title" className="font-display text-[30px] leading-none font-extrabold tracking-[-0.02em] text-night sm:text-[38px]">
              From the chamber
            </h2>
            <span className="bg-cobalt-deep px-2.5 py-1.5 text-[11px] leading-none font-bold tracking-[0.14em] text-white uppercase">PCCI News</span>
          </div>
          <div className="flex items-center gap-5 text-[13px]">
            <span className="hidden font-semibold text-slate md:inline">{vm.today}</span>
            <Link to="/news" className="inline-flex items-center gap-1.5 font-bold text-cobalt-deep hover:text-cobalt">
              All news <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>

        {vm.isLoading ? (
          <div className="mt-6 grid gap-4 lg:grid-cols-12" aria-busy aria-label="Loading the news">
            <div className="aspect-[16/10] animate-pulse bg-line/60 lg:col-span-6 lg:aspect-auto lg:h-[460px]" />
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-3 lg:grid-cols-1">
              <div className="aspect-[16/9] animate-pulse bg-line/60" />
              <div className="aspect-[16/9] animate-pulse bg-line/60" />
            </div>
            <div className="h-[460px] animate-pulse rounded-xl bg-line/60 lg:col-span-3" />
          </div>
        ) : (
          vm.lead && (
            <div className="mt-6 grid gap-4 lg:grid-cols-12">
              {/* Lead story, with the two beside it sharing its height on wide screens */}
              <Reveal className="flex flex-col lg:col-span-6 lg:h-[clamp(440px,58vh,560px)]">
                <OverlayStory article={vm.lead} size="lg" fill />
              </Reveal>
              {vm.second.length > 0 && (
                <div className="grid gap-4 sm:grid-cols-2 lg:col-span-3 lg:flex lg:h-[clamp(440px,58vh,560px)] lg:flex-col">
                  {vm.second.map((a, i) => (
                    <Reveal key={a.id} delay={0.06 * (i + 1)} className="flex flex-col lg:min-h-0 lg:flex-1">
                      <OverlayStory article={a} fill />
                    </Reveal>
                  ))}
                </div>
              )}
              <Reveal delay={0.15} className={vm.second.length ? 'lg:col-span-3' : 'lg:col-span-6'}>
                <LatestBox title="Latest updates" articles={vm.headlines} moreLabel="Read more news" />
              </Reveal>
            </div>
          )
        )}
      </div>
    </section>
  );
};
