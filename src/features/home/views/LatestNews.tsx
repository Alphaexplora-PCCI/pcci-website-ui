import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import type { Article } from '../../../shared/models/types';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { ArticleCard } from '../../../shared/components/ArticleCard';
import { Reveal } from '../../../shared/components/Reveal';

export const LatestNews = ({ articles }: { articles: Article[] }) => (
  <section className="bg-white py-20 sm:py-24" aria-labelledby="news-title">
    <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <SectionHeading id="news-title" eyebrow="Advocacy & news" title="Latest from the chamber" />
        <Link to="/news" className="link-arrow shrink-0">
          All news <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {articles.map((a, i) => (
          <Reveal key={a.slug} delay={i * 0.05}>
            <ArticleCard article={a} />
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);
