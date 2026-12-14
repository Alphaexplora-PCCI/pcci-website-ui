import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { useLatestNewsViewModel } from '../viewModels/useHomeViewModel';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { ArticleLead } from '../../../shared/components/ArticleLead';
import { ArticleRow } from '../../../shared/components/ArticleRow';
import { Reveal } from '../../../shared/components/Reveal';

/**
 * FROM THE CHAMBER, editorial layout: one lead story in a river-cut
 * photo, then a headline list with dates set in the margin.
 */
export const LatestNews = () => {
  const { latestNews } = useLatestNewsViewModel();
  const [lead, ...rest] = latestNews;

  return (
    <section className="bg-white py-20 sm:py-28" aria-labelledby="news-title">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading id="news-title" title="From the chamber." />
          <Link to="/news" className="link-arrow shrink-0">
            All news <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {lead && (
          <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-12">
            <Reveal className="lg:col-span-7">
              <ArticleLead article={lead} />
            </Reveal>
            <ol className="border-b border-line lg:col-span-5">
              {rest.map((a, i) => (
                <ArticleRow key={a.slug} article={a} delay={i * 0.06} />
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
};
