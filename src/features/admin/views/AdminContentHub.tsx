import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { Search, X } from 'lucide-react';
import { useContentHubViewModel, type HighlightPart } from '../viewModels/useContentHubViewModel';
import { Badge, Content, EmptyState, Header, ResultsSkeleton } from './adminUi';
import { Skel } from '../../../shared/components/Skeleton';

const Marked = ({ parts }: { parts: HighlightPart[] }) => (
  <>
    {parts.map((p, i) =>
      p.match ? (
        <mark key={i}>
          {p.text}
        </mark>
      ) : (
        <span key={i}>{p.text}</span>
      ),
    )}
  </>
);

/**
 * Manage content, one search box over everything on the website, and the
 * Sections hub (a numbered ledger) underneath when nothing is being searched.
 */
export const AdminContentHub = () => {
  const vm = useContentHubViewModel();
  const input = useRef<HTMLInputElement>(null);

  // "/" jumps to the search box, as in most editors.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.key === '/' && !(t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <Header title="Manage content" subtitle="Search news, files, photos, officers and affiliates, or open a section to add, edit or remove what visitors see. Events have their own tab." />
      <Content>
        <form role="search" onSubmit={(e) => e.preventDefault()} className="relative max-w-[720px]">
          <label htmlFor="content-search" className="sr-only">
            Search all website content
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-[18px] w-[18px] -translate-y-1/2 text-adm-faint" />
          <input
            ref={input}
            id="content-search"
            type="search"
            value={vm.query}
            onChange={(e) => vm.setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && vm.setQuery('')}
            placeholder="Search all website content"
            autoComplete="off"
            className="adm-input !h-12 pr-20 pl-11 !text-[15px]"
          />
          {vm.query ? (
            <button type="button" onClick={() => vm.setQuery('')} aria-label="Clear search" className="absolute top-1/2 right-3 grid h-8 w-8 -translate-y-1/2 place-items-center text-adm-faint hover:text-adm-strong">
              <X className="h-4 w-4" />
            </button>
          ) : (
            <kbd className="adm-num pointer-events-none absolute top-1/2 right-4 hidden -translate-y-1/2 border border-adm-line-strong px-1.5 text-[12px] text-adm-faint sm:block">/</kbd>
          )}
        </form>

        {vm.searching ? (
          <section aria-live="polite" className="mt-8">
            {vm.pending && vm.results.length === 0 ? (
              <ResultsSkeleton />
            ) : vm.results.length === 0 ? (
              <EmptyState title={`Nothing on the website mentions “${vm.query.trim()}”.`} />
            ) : (
              <>
                <div className="adm-panel">
                <p className="border-b border-adm-line px-5 py-3.5 text-sm text-adm-muted">
                  <span className="font-semibold text-adm-strong">
                    {vm.results.length} {vm.results.length === 1 ? 'result' : 'results'}
                  </span>{' '}
                  for “{vm.resultsFor}”: {vm.bySection.map((s) => `${s.label} ${s.count}`).join(' · ')}
                </p>
                <ul>
                  {vm.results.map((r) => (
                    <li key={`${r.section}:${r.key}`} className="border-t border-adm-line-soft first:border-t-0">
                      <Link to={r.editPath} state={{ returnTo: vm.returnTo }} className="group grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-1 px-5 py-4 hover:bg-adm-subtle/60 sm:grid-cols-[10rem_1fr_auto] sm:gap-6">
                        <span className="col-span-2 text-[13px] sm:col-span-1">
                          <span className="text-adm-strong">{r.sectionLabel}</span>
                          <span className="text-adm-muted"> · {r.field}</span>
                        </span>
                        <span className="min-w-0">
                          <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                            <span className="adm-head text-[17px] leading-snug font-semibold text-adm-strong group-hover:underline">
                              <Marked parts={r.titleParts} />
                            </span>
                            {r.isSample && <Badge tone="neutral">sample text</Badge>}
                          </span>
                          {r.field !== 'Title' && r.field !== 'Name' && (
                            <span className="mt-1 block text-[13px] leading-relaxed text-adm-muted">
                              <Marked parts={r.snippetParts} />
                            </span>
                          )}
                        </span>
                        <span className="row-start-1 text-[13px] text-adm-text underline decoration-adm-line-strong underline-offset-[3px] group-hover:decoration-current sm:row-start-auto">Edit</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                </div>
              </>
            )}
          </section>
        ) : (
          <>
            <h2 className="mt-10 mb-3 text-[16px] text-adm-strong">Sections</h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:gap-4 xl:grid-cols-3">
              {vm.sections.map((s) => (
                <li key={s.slug}>
                  <Link to={s.slug} aria-label={`Open ${s.label}`} className="adm-panel group flex h-full flex-col px-5 py-4 transition-colors hover:border-adm-line-strong">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="adm-head text-[17px] text-adm-strong group-hover:underline">{s.label}</span>
                      {s.count === undefined ? <Skel className="h-3 w-14" /> : <span className="adm-num text-[13px] text-adm-muted">{s.count} {s.count === 1 ? 'item' : 'items'}</span>}
                    </span>
                    <span className="mt-1.5 text-[13px] leading-relaxed text-adm-muted">{s.description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </Content>
    </>
  );
};
