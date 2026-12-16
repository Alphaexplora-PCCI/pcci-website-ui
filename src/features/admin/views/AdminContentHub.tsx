import { useEffect, useRef, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { Clock, ExternalLink, FileText, FolderOpen, Handshake, History, Images, Layers, Newspaper, Plus, Search, TriangleAlert, UserRound, X } from 'lucide-react';
import { useContentHubViewModel, type HighlightPart } from '../viewModels/useContentHubViewModel';
import { Badge, Content, EmptyState, Header, ResultsSkeleton } from './adminUi';
import { type MenuItem } from './dataTable';
import { GridCard, Meta, Pill, StatCard, StatRow, ToolbarCard } from './cardGrid';
import { PILL } from './pillColors';

/** Each section's picture: an icon on a tinted band. */
const SECTION_ART: Record<string, { icon: ReactNode; tint: string }> = {
  articles: { icon: <Newspaper strokeWidth={1.4} aria-hidden />, tint: 'bg-[#E8EEFF] text-[#2645F5] dark:bg-[#2645F5]/15 dark:text-[#A9B8FF]' },
  resources: { icon: <FileText strokeWidth={1.4} aria-hidden />, tint: 'bg-[#FFF4D6] text-[#8A5A00] dark:bg-[#E8A400]/12 dark:text-[#F2C766]' },
  albums: { icon: <Images strokeWidth={1.4} aria-hidden />, tint: 'bg-[#E3F6EC] text-[#0B7A3E] dark:bg-[#0B7A3E]/20 dark:text-[#7FD8A6]' },
  officers: { icon: <UserRound strokeWidth={1.4} aria-hidden />, tint: 'bg-[#EFE8FF] text-[#5B3CC4] dark:bg-[#5B3CC4]/20 dark:text-[#C4B3FF]' },
  affiliates: { icon: <Handshake strokeWidth={1.4} aria-hidden />, tint: 'bg-[#E4F4F8] text-[#0E6E85] dark:bg-[#0E6E85]/25 dark:text-[#86D3E6]' },
};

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
  const navigate = useNavigate();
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
      <Content className="space-y-4">
        <StatRow>
          <StatCard icon={<Layers />} label="Items on the website" value={vm.totals.items} loading={!vm.totals.loaded} />
          <StatCard
            icon={<TriangleAlert />}
            label="Sample text to replace"
            value={vm.totals.samples}
            loading={!vm.totals.loaded}
            accent={vm.totals.samples > 0}
            hint="Placeholders from the website’s launch, still to be replaced with real content."
          />
          <StatCard icon={<History />} label="Changed in 30 days" value={vm.totals.recent} loading={!vm.totals.loaded} />
        </StatRow>

        <ToolbarCard>
          <form role="search" onSubmit={(e) => e.preventDefault()} className="relative min-w-[220px] flex-1">
            <label htmlFor="content-search" className="sr-only">
              Search all website content
            </label>
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-adm-faint" />
            <input
              ref={input}
              id="content-search"
              type="search"
              value={vm.query}
              onChange={(e) => vm.setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && vm.setQuery('')}
              placeholder="Search all website content: news, files, albums, officers, affiliates…"
              autoComplete="off"
              className="h-9 w-full rounded-lg border border-adm-line-strong bg-adm-panel pr-10 pl-9 text-[13px] text-adm-strong placeholder:text-adm-faint focus:border-adm-accent focus:shadow-[0_0_0_1px_var(--adm-accent)] focus:outline-none!"
            />
            {vm.query ? (
              <button type="button" onClick={() => vm.setQuery('')} aria-label="Clear search" className="absolute top-1/2 right-2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded text-adm-faint hover:text-adm-strong">
                <X className="h-4 w-4" />
              </button>
            ) : (
              <kbd className="adm-num pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded border border-adm-line-strong px-1.5 text-[11px] text-adm-faint sm:block">/</kbd>
            )}
          </form>
        </ToolbarCard>

        {vm.searching ? (
          <section aria-live="polite">
            {vm.pending && vm.results.length === 0 ? (
              <ResultsSkeleton />
            ) : vm.results.length === 0 ? (
              <EmptyState title={`Nothing on the website mentions “${vm.query.trim()}”.`} />
            ) : (
              <>
                <div className="overflow-hidden rounded-xl border border-adm-line bg-adm-panel">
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
            <h2 className="sr-only">Sections</h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
              {vm.sections.map((s) => {
                const art = SECTION_ART[s.id]!;
                const menu: MenuItem[] = [
                  { label: `Open ${s.label}`, icon: <FolderOpen />, onClick: () => navigate(s.slug) },
                  { label: `New ${s.noun}`, icon: <Plus />, onClick: () => navigate(`${s.slug}/new`) },
                  { label: 'View on website', icon: <ExternalLink />, to: s.publicPath, external: true },
                  ...(s.samples > 0 ? [{ label: `Show sample text (${s.samples})`, icon: <TriangleAlert />, onClick: () => navigate(`${s.slug}?status=sample`), hint: 'Placeholders still to replace.' }] : []),
                ];
                return (
                  <GridCard
                    key={s.slug}
                    to={s.slug}
                    title={s.label}
                    menu={menu}
                    menuLabel={`More actions for ${s.label}`}
                    mediaHeight="h-[108px]"
                    media={<div className={`grid h-full place-items-center [&_svg]:h-10 [&_svg]:w-10 ${art.tint}`}>{art.icon}</div>}
                    pills={
                      s.count === undefined ? undefined : (
                        <>
                          <Pill className={PILL.plain}>
                            {s.count} {s.count === 1 ? 'item' : 'items'}
                          </Pill>
                          {s.samples > 0 && <Pill className={PILL.amber}>{s.samples} sample</Pill>}
                        </>
                      )
                    }
                    blurb={s.description}
                    meta={
                      s.count === undefined ? (
                        <li className="h-3 w-24 animate-pulse rounded bg-adm-subtle" />
                      ) : (
                        <>
                          <Meta icon={<Clock />}>{s.lastUpdated ? `Last change ${s.lastUpdated}` : 'Nothing added yet'}</Meta>
                          {s.recent > 0 && <Meta icon={<History />}>{s.recent} changed in the last 30 days</Meta>}
                          {s.samples > 0 ? (
                            <Meta icon={<TriangleAlert />} tone="text-adm-warning-text">
                              {s.samples} still {s.samples === 1 ? 'shows' : 'show'} sample text
                            </Meta>
                          ) : (
                            s.count > 0 && <Meta icon={<Layers />}>All real content</Meta>
                          )}
                        </>
                      )
                    }
                    footer={
                      <>
                        <span className="truncate font-medium text-adm-strong">Open →</span>
                        <Link to={`${s.slug}/new`} className="relative z-10 inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-1 font-medium text-adm-strong hover:bg-adm-subtle">
                          <Plus className="h-3.5 w-3.5" aria-hidden /> New {s.noun}
                        </Link>
                      </>
                    }
                  />
                );
              })}
            </div>
          </>
        )}
      </Content>
    </>
  );
};
